import { rasterise } from './field.js'
import { FRAG, VERT } from './shader.js'

/* The soft page. One canvas, one material, and a small membrane simulation so
 * that whatever touches it leaves a dent, a wobble and a ripple.
 *
 * A scene is { bg, body, matte, build({ W, H }) }. build returns, in CSS px for
 * the current window:
 *   draw(ctx)            the flat shape, painted in black
 *   L, round, close, grow   how it inflates (see field.js)
 *   print                { source, rect, crop, still } laid over the shape;
 *                        source is an image, a canvas or a playing video, and
 *                        still an image to show until that video is ready.
 *                        live { video, x, y, w, h, k } redraws one part of a
 *                        canvas source from a clip as it plays
 *   sync(x, y)           every other point a touch there should move as well
 *
 * go(p) takes a scene number with a fraction: 1.4 is 40 % of the way from
 * scene 1 to scene 2. */

const SIM = 20 // CSS px per membrane cell
const TENSION = 1500
const HOME = 170
const DAMP = 3.4
const REACH = 120

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const ramp = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
// a quick rise that goes a little too far and comes back
const pop = (t) => (t >= 1 ? 1 : 1 - Math.exp(-6.2 * t) * Math.cos(9.4 * t) * (1 - t))

/* onLost: the graphics card took the picture away, or the worker failed, after
 * a good start. The page then begins again, or carries on without it. */
export function createStage(canvas, { still = false, onFrame, onLost } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' })
  if (!gl) return null

  const compile = (type, src) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    return s
  }
  const prog = gl.createProgram()
  const vs = compile(gl.VERTEX_SHADER, VERT)
  const fs = compile(gl.FRAGMENT_SHADER, FRAG)
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.bindAttribLocation(prog, 0, 'a')
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn('soft page:', gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(prog))
    return null
  }
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const at = {}
  const U = (name) => (at[name] ??= gl.getUniformLocation(prog, name))
  const texture = () => {
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ]) gl.texParameteri(gl.TEXTURE_2D, k, v)
    return t
  }
  const blank = texture()
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))

  const worker = new Worker(new URL('./field.worker.js', import.meta.url), { type: 'module' })
  let ended = false
  const lost = () => {
    if (ended) return
    ended = true
    onLost?.()
  }
  canvas.addEventListener('webglcontextlost', lost)
  worker.onerror = lost
  const waiting = new Map()
  let ticket = 0
  worker.onmessage = ({ data: { id, f } }) => {
    waiting.get(id)?.(f)
    waiting.delete(id)
  }

  let scenes = []
  let W = 0
  let H = 0
  let dpr = 1
  let dom = { x: 0, y: 0, w: 1, h: 1 }
  let sim = null
  let wanted = 0
  let shown = 0
  let speed = 0
  let live = false
  let raf = 0
  let last = 0
  let quiet = 0
  let finger = null
  let quality = 1 // lowered when the machine cannot keep up
  let slow = 0

  // ---- the membrane ------------------------------------------------------
  const makeSim = () => {
    const w = Math.ceil(dom.w / SIM) + 1
    const h = Math.ceil(dom.h / SIM) + 1
    const n = w * h
    const f = () => new Float32Array(n)
    sim = { w, h, x: f(), y: f(), z: f(), vx: f(), vy: f(), vz: f(), out: new Float32Array(n * 4), tex: sim?.tex ?? texture() }
  }
  const step = (dt) => {
    const { w, h, x, y, z, vx, vy, vz } = sim
    const damp = Math.exp(-DAMP * dt)
    for (const [a, v, home, pull] of [[x, vx, HOME, TENSION], [y, vy, HOME, TENSION], [z, vz, HOME * 1.25, TENSION * 1.2]]) {
      for (let j = 0; j < h; j += 1) {
        const up = j ? -w : 0
        const dn = j < h - 1 ? w : 0
        for (let i = 0; i < w; i += 1) {
          const c = j * w + i
          const m = a[c]
          const lap = a[i ? c - 1 : c] + a[i < w - 1 ? c + 1 : c] + a[c + up] + a[c + dn] - 4 * m
          v[c] += (lap * pull - m * home) * dt
        }
      }
      for (let c = 0; c < a.length; c += 1) {
        v[c] *= damp
        a[c] = clamp(a[c] + v[c] * dt, -170, 170)
      }
    }
  }
  const push = (px, py, dx, dy, depth, reach) => {
    const { w, h, z, vx, vy, vz } = sim
    const ci = ((px - dom.x) / dom.w) * w - 0.5
    const cj = ((py - dom.y) / dom.h) * h - 0.5
    const r = reach / SIM
    for (let j = Math.max(0, Math.floor(cj - r * 2)); j <= Math.min(h - 1, Math.ceil(cj + r * 2)); j += 1) {
      for (let i = Math.max(0, Math.floor(ci - r * 2)); i <= Math.min(w - 1, Math.ceil(ci + r * 2)); i += 1) {
        const g = Math.exp(-((i - ci) ** 2 + (j - cj) ** 2) / (r * r * 0.5))
        if (g < 0.01) continue
        const c = j * w + i
        vx[c] += dx * g
        vy[c] += dy * g
        if (depth) vz[c] += (-depth * g - z[c]) * 26 * g
      }
    }
  }

  // Points that move together: one touch, or everything the scene ties to it.
  const spots = (x, y, reach) => {
    const s = scenes[Math.round(shown)]
    const tied = Math.abs(shown - Math.round(shown)) < 0.2 && s?.made?.sync?.(x, y)
    return tied || [[x, y, reach]]
  }
  // Hold the page under a resting finger: down by `depth`, and pulled along by
  // (px, py) if the finger has taken hold of it.
  const hold = ({ x, y, depth, reach, pull }, dt) => {
    const { w, h, x: ax, y: ay, z, vx, vy, vz } = sim
    for (const [px, py, r0, give = 1] of spots(x, y, reach)) {
      const ci = ((px - dom.x) / dom.w) * w - 0.5
      const cj = ((py - dom.y) / dom.h) * h - 0.5
      const r = r0 / SIM
      for (let j = Math.max(0, Math.floor(cj - r * 2)); j <= Math.min(h - 1, Math.ceil(cj + r * 2)); j += 1) {
        for (let i = Math.max(0, Math.floor(ci - r * 2)); i <= Math.min(w - 1, Math.ceil(ci + r * 2)); i += 1) {
          const g = Math.exp(-((i - ci) ** 2 + (j - cj) ** 2) / (r * r * 0.5))
          if (g < 0.02) continue
          const c = j * w + i
          vz[c] += (-depth * g - z[c]) * 1700 * g * dt
          if (!pull) continue
          vx[c] += (pull[0] * give * g - ax[c]) * 2600 * g * dt
          vy[c] += (pull[1] * give * g - ay[c]) * 2600 * g * dt
        }
      }
    }
  }

  // ---- scenes ------------------------------------------------------------
  const prepare = (s) => {
    if (!s || !W) return
    const key = `${W}x${H}`
    if (s.key === key) return
    s.key = key
    const b = s.build({ W, H })
    const raster = rasterise(b.draw, dom, Math.max(W, H) < 1000 ? 720 : 900)
    const id = (ticket += 1)
    waiting.set(id, (f) => {
      if (s.key !== key) return
      Object.assign(s, { made: b, reach: f.reach, res: [f.w, f.h], mres: [f.mw, f.mh] })
      s.tex ??= texture()
      gl.bindTexture(gl.TEXTURE_2D, s.tex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, f.w, f.h, 0, gl.RG, gl.FLOAT, f.data)
      s.soft ??= texture()
      gl.bindTexture(gl.TEXTURE_2D, s.soft)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, f.mw, f.mh, 0, gl.RED, gl.FLOAT, f.melt)
      if (s.born === undefined) s.born = 0
      wake()
    })
    worker.postMessage({ id, raster, opts: { L: b.L, round: b.round, close: b.close, grow: b.grow } }, [raster.cov.buffer])
  }
  const paint = (s) => {
    const print = s.made?.print
    let src = print?.source
    if (!src) return blank
    let video = src instanceof HTMLVideoElement
    // until it has really started, a clip may only have a black frame to give
    if (video && (src.readyState < 2 || (src.paused && !src.played.length))) {
      if (!print.still) return s.ptex ?? blank
      src = print.still
      video = false
    }
    if (video || s.painted !== src) {
      s.ptex ??= texture()
      gl.bindTexture(gl.TEXTURE_2D, s.ptex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src)
      const mips = !video && !print.live
      if (mips) gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)
      s.painted = src
      s.liveAt = -1
    }
    const part = print.live
    if (part && part.video.readyState >= 2 && part.video.currentTime !== s.liveAt) {
      s.liveAt = part.video.currentTime
      const pw = Math.round(part.w * part.k)
      const ph = Math.round(part.h * part.k)
      const c = (s.patch ??= document.createElement('canvas'))
      if (c.width !== pw || c.height !== ph) {
        c.width = pw
        c.height = ph
      }
      const ctx = c.getContext('2d')
      ctx.imageSmoothingEnabled = false // it is pixel art
      ctx.drawImage(part.video, 0, 0, pw, ph)
      gl.bindTexture(gl.TEXTURE_2D, s.ptex)
      gl.texSubImage2D(gl.TEXTURE_2D, 0, Math.round(part.x * part.k), Math.round(part.y * part.k), gl.RGBA, gl.UNSIGNED_BYTE, c)
    }
    return s.ptex
  }
  const bind = (unit, name, tex) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.uniform1i(U(name), unit)
  }

  const draw = () => {
    const pos = clamp(shown, 0, scenes.length - 1)
    const i = Math.min(scenes.length - 1, Math.floor(pos + 5e-4))
    const j = Math.min(scenes.length - 1, i + 1)
    const t = i === j ? 0 : Math.max(0, pos - i)
    const A = scenes[i]
    const B = scenes[j]
    prepare(A)
    if (t > 0) prepare(B)

    const { out, x, y, z, w, h } = sim
    for (let c = 0; c < x.length; c += 1) {
      out[c * 4] = x[c]
      out[c * 4 + 1] = y[c]
      out[c * 4 + 2] = z[c]
    }
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, sim.tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.FLOAT, out)

    const flood = ramp(0.06, 0.6, t)
    const riseA = A.made ? pop(A.born ?? 0) : 0
    const riseB = B.made && t > 0 ? ramp(0.52, 0.94, t) * Math.min(1, (B.born ?? 0) * 2) : 0
    const pa = paint(A)
    const pb = riseB > 0 ? paint(B) : blank
    bind(0, 'uA', A.tex ?? blank)
    bind(1, 'uB', B.tex ?? blank)
    bind(2, 'uMeltA', A.soft ?? blank)
    bind(3, 'uSim', sim.tex)
    bind(4, 'uPrA', pa)
    bind(5, 'uPrB', pb)
    gl.uniform2f(U('uView'), W, H)
    gl.uniform1f(U('uDpr'), dpr)
    gl.uniform4f(U('uDom'), dom.x, dom.y, dom.w, dom.h)
    gl.uniform2f(U('uSimRes'), w, h)
    gl.uniform2f(U('uMeltRes'), ...(A.mres ?? [1, 1]))
    gl.uniform2f(U('uResA'), ...(A.res ?? [1, 1]))
    gl.uniform2f(U('uResB'), ...(B.res ?? [1, 1]))
    gl.uniform2f(U('uRise'), A.made ? Math.max(riseA, 0) : 0, riseB)
    gl.uniform1f(U('uMelt'), A.made ? ramp(0, 0.34, flood) : 0)
    gl.uniform1f(U('uGrow'), flood ** 1.9 * ((A.reach ?? 0) + 90))
    // a picture gives way to the next page's colour sooner than a plain body
    gl.uniform1f(U('uGone'), A.made?.print ? ramp(0.02, 0.4, flood) : ramp(0.2, 0.9, flood))
    gl.uniform1f(U('uSettle'), A.made ? ramp(0.78, 1, flood) : ramp(0.2, 0.8, flood))
    gl.uniform3fv(U('uBgA'), hex(A.bg))
    gl.uniform3fv(U('uBgB'), hex(B.bg))
    gl.uniform3fv(U('uBodyA'), hex(A.body))
    gl.uniform3fv(U('uBodyB'), hex(B.body))
    for (const [k, s, tex] of [['A', A, pa], ['B', B, pb]]) {
      const r = s.made?.print?.rect
      gl.uniform4f(U(`uRect${k}`), r?.x ?? 0, r?.y ?? 0, r?.w ?? 1, r?.h ?? 1)
      gl.uniform4f(U(`uCrop${k}`), ...(s.made?.print?.crop ?? [0, 0, 1, 1]))
      if (k === 'A') gl.uniform2f(U('uHasPr'), tex === blank ? 0 : 1, pb === blank ? 0 : 1)
    }
    gl.uniform2f(U('uFlat'), A.matte ?? 0, B.matte ?? 0)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const advance = (dt) => {
    if (still) {
      shown = Math.round(wanted)
      for (const s of scenes) if (s.made) s.born = 1
      return
    }
    // a critically damped follow, so wheel clicks do not show
    const k = 170
    speed += ((wanted - shown) * k - speed * 2 * Math.sqrt(k)) * dt
    shown += speed * dt
    if (Math.abs(wanted - shown) < 5e-4 && Math.abs(speed) < 5e-3) {
      shown = wanted
      speed = 0
    }
    for (const s of scenes) if (s.made && s.born < 1 && Math.abs(shown - scenes.indexOf(s)) < 0.9) s.born = Math.min(1, s.born + dt / 0.95)
    const n = Math.max(1, Math.round(dt / 0.0084))
    for (let i = 0; i < n; i += 1) {
      if (finger) hold(finger, dt / n)
      step(dt / n)
    }
  }
  const restless = () => {
    if (shown !== wanted) return true
    const near = [scenes[Math.floor(shown)], scenes[Math.ceil(shown)]]
    if (near.some((s) => s && (!s.made || s.born < 1))) return true
    const print = near[0]?.made?.print
    if ([print?.source, print?.live?.video].some((v) => v instanceof HTMLVideoElement && !v.paused)) return true
    // still moving? (a finger resting on the page is not)
    const { vx, vy, vz } = sim
    let m = 0
    for (let c = 0; c < vx.length; c += 3) m = Math.max(m, Math.abs(vx[c]) + Math.abs(vy[c]) + Math.abs(vz[c]))
    return m > 1.2
  }
  const fit = () => {
    const ratio = Math.min(globalThis.devicePixelRatio || 1, W * H > 1.7e6 ? 1.5 : 2)
    dpr = Math.max(0.6, ratio * quality)
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
  }
  // Running below about 40 frames a second for half a second: draw fewer
  // pixels. The edges get softer; the movement stays smooth.
  const pace = (ms) => {
    if (ms > 250) return
    slow = clamp(slow + (ms > 25 ? 1 : -0.7), 0, 30)
    if (slow < 18 || dpr <= 0.6) return
    slow = 0
    quality *= 0.72
    fit()
  }
  const frame = (now) => {
    raf = 0
    if (!live || !sim || !scenes.length) return
    pace(now - last)
    advance(clamp((now - last) / 1000, 0.001, 0.034))
    last = now
    draw()
    onFrame?.(shown)
    quiet = restless() ? 0 : quiet + 1
    if (quiet < 8) raf = requestAnimationFrame(frame)
  }
  const wake = () => {
    quiet = 0
    if (live && !raf) {
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
  }

  return {
    size(w, h) {
      W = w
      H = h
      fit()
      const m = Math.max(W, H) * 0.06
      dom = { x: -m, y: -m, w: W + 2 * m, h: H + 2 * m }
      makeSim()
      wake()
    },
    set(list) {
      scenes = list
      wake()
    },
    warm: (i) => prepare(scenes[i]),
    /** Build scene i if needed; again, when its picture has changed. */
    refresh(i, again) {
      const s = scenes[i]
      if (!s) return
      if (again) s.key = undefined
      prepare(s)
    },
    go(p) {
      wanted = clamp(p, 0, scenes.length - 1)
      wake()
    },
    jump(p) {
      wanted = shown = p
      speed = 0
      wake()
    },
    at: () => shown,
    /** Is this spot one of several that move together? */
    tied: (x, y) => Boolean(scenes[Math.round(shown)]?.made?.sync?.(x, y)),
    press(x, y, dx = 0, dy = 0, depth = 0, reach = REACH) {
      if (still || !sim) return
      for (const [qx, qy, r] of spots(x, y, reach)) push(qx, qy, dx, dy, depth, r)
      wake()
    },
    /** A finger at x, y, pressing `depth` deep and pulling the page by
     *  `pull` [dx, dy]; call with nothing to lift it. */
    finger(x, y, depth, reach = REACH, pull = null) {
      finger = still || x === undefined ? null : { x, y, depth, reach, pull }
      wake()
    },
    slosh(v) {
      if (still || !sim) return
      for (let c = 0; c < sim.vy.length; c += 1) sim.vy[c] += v
      wake()
    },
    play(on) {
      live = on
      if (on) wake()
      else cancelAnimationFrame(raf)
      if (!on) raf = 0
    },
    wake,
    /** Everything around scene i is built. */
    ready: (i) => Boolean(scenes[i]?.made),
    /** For checks: milliseconds of GPU work per frame. */
    cost(n = 40) {
      const px = new Uint8Array(4)
      draw()
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
      const t0 = performance.now()
      for (let i = 0; i < n; i += 1) {
        draw()
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
      }
      return (performance.now() - t0) / n
    },
    /** For checks: move time on by hand and paint. */
    tick(ms, times = 1) {
      for (let n = 0; n < times; n += 1) advance(ms / 1000)
      draw()
    },
    destroy() {
      ended = true
      live = false
      cancelAnimationFrame(raf)
      worker.terminate()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
