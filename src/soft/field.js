/* Turns a flat black drawing into something that can be inflated.
 *
 * For every cell of a coarse grid over the screen it stores two numbers:
 *   d  how far the cell is from the outline, in CSS px (negative inside)
 *   q  how full it is there
 * and the shader makes a height out of them: h = sqrt(2 * -d * q). The fullness
 * comes from solving a membrane equation inside the outline, which is what
 * makes a letter stroke come out as a round tube and a big panel as a cushion,
 * instead of the ridged "bevel" that distance alone would give.
 *
 * Both numbers blend cleanly between two drawings, and that is the whole trick
 * behind one thing melting into the next. */

const INF = 1e20

function edt1d(f, d, v, z, n) {
  let k = 0
  v[0] = 0
  z[0] = -INF
  z[1] = INF
  for (let q = 1; q < n; q += 1) {
    let s
    do {
      const r = v[k]
      s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2
    } while (s <= z[k] && --k > -1)
    k += 1
    v[k] = q
    z[k] = s
    z[k + 1] = INF
  }
  k = 0
  for (let q = 0; q < n; q += 1) {
    while (z[k + 1] < q) k += 1
    const r = v[k]
    d[q] = f[r] + (q - r) * (q - r)
  }
}

function edt(grid, w, h) {
  const n = Math.max(w, h)
  const f = new Float64Array(n)
  const d = new Float64Array(n)
  const v = new Uint16Array(n)
  const z = new Float64Array(n + 1)
  for (let x = 0; x < w; x += 1) {
    for (let y = 0; y < h; y += 1) f[y] = grid[y * w + x]
    edt1d(f, d, v, z, h)
    for (let y = 0; y < h; y += 1) grid[y * w + x] = d[y]
  }
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) f[x] = grid[y * w + x]
    edt1d(f, d, v, z, w)
    for (let x = 0; x < w; x += 1) grid[y * w + x] = d[x]
  }
}

/** Signed distance in cells from antialiased coverage (0..1). */
function signedDistance(cov, w, h) {
  const outer = new Float64Array(w * h)
  const inner = new Float64Array(w * h)
  for (let i = 0; i < w * h; i += 1) {
    const a = cov[i]
    outer[i] = a >= 1 ? 0 : a <= 0 ? INF : Math.max(0, 0.5 - a) ** 2
    inner[i] = a >= 1 ? INF : a <= 0 ? 0 : Math.max(0, a - 0.5) ** 2
  }
  edt(outer, w, h)
  edt(inner, w, h)
  const out = new Float32Array(w * h)
  for (let i = 0; i < w * h; i += 1) out[i] = Math.sqrt(outer[i]) - Math.sqrt(inner[i])
  return out
}

function blur(src, w, h, sigma) {
  if (sigma <= 0.05) return src
  const r = Math.ceil(sigma * 2.6)
  const k = new Float32Array(r * 2 + 1)
  let sum = 0
  for (let i = -r; i <= r; i += 1) sum += k[i + r] = Math.exp((-i * i) / (2 * sigma * sigma))
  for (let i = 0; i < k.length; i += 1) k[i] /= sum
  const tmp = new Float32Array(w * h)
  const out = new Float32Array(w * h)
  for (let y = 0; y < h; y += 1) {
    const row = y * w
    for (let x = 0; x < w; x += 1) {
      let s = 0
      for (let i = -r; i <= r; i += 1) s += src[row + Math.min(w - 1, Math.max(0, x + i))] * k[i + r]
      tmp[row + x] = s
    }
  }
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      let s = 0
      for (let i = -r; i <= r; i += 1) s += tmp[Math.min(h - 1, Math.max(0, y + i)) * w + x] * k[i + r]
      out[y * w + x] = s
    }
  }
  return out
}

/** lap(u) - u / L^2 = -1 inside, u = 0 outside. Coarse grids first. */
function membrane(inside, w, h, cell, L) {
  const levels = [{ m: inside, w, h, c: cell }]
  while (Math.min(levels.at(-1).w, levels.at(-1).h) > 24 && levels.length < 6) {
    const a = levels.at(-1)
    const nw = Math.ceil(a.w / 2)
    const nh = Math.ceil(a.h / 2)
    const m = new Uint8Array(nw * nh)
    for (let y = 0; y < nh; y += 1) {
      for (let x = 0; x < nw; x += 1) {
        let n = 0
        for (let j = 0; j < 2; j += 1) {
          for (let i = 0; i < 2; i += 1) {
            const xx = x * 2 + i
            const yy = y * 2 + j
            if (xx < a.w && yy < a.h) n += a.m[yy * a.w + xx]
          }
        }
        m[y * nw + x] = n >= 2 ? 1 : 0
      }
    }
    levels.push({ m, w: nw, h: nh, c: a.c * 2 })
  }
  let u = null
  for (let l = levels.length - 1; l >= 0; l -= 1) {
    const { m, w: gw, h: gh, c } = levels[l]
    const next = new Float32Array(gw * gh)
    if (u) {
      const p = levels[l + 1]
      for (let y = 0; y < gh; y += 1) {
        const fy = Math.min(p.h - 1, Math.max(0, (y - 0.5) / 2))
        const y0 = Math.floor(fy)
        const y1 = Math.min(p.h - 1, y0 + 1)
        const ty = fy - y0
        for (let x = 0; x < gw; x += 1) {
          if (!m[y * gw + x]) continue
          const fx = Math.min(p.w - 1, Math.max(0, (x - 0.5) / 2))
          const x0 = Math.floor(fx)
          const x1 = Math.min(p.w - 1, x0 + 1)
          const tx = fx - x0
          next[y * gw + x] =
            (u[y0 * p.w + x0] * (1 - tx) + u[y0 * p.w + x1] * tx) * (1 - ty) +
            (u[y1 * p.w + x0] * (1 - tx) + u[y1 * p.w + x1] * tx) * ty
        }
      }
    }
    const source = c * c
    const inv = 1 / (4 + (c * c) / (L * L))
    const omega = 1.62
    const sweeps = l === levels.length - 1 ? 60 : l === 0 ? 22 : 34
    for (let s = 0; s < sweeps; s += 1) {
      for (let red = 0; red < 2; red += 1) {
        for (let y = 1; y < gh - 1; y += 1) {
          const row = y * gw
          for (let x = 1 + ((y + red) & 1); x < gw - 1; x += 2) {
            const i = row + x
            if (!m[i]) continue
            const v = (next[i - 1] + next[i + 1] + next[i - gw] + next[i + gw] + source) * inv
            next[i] += (v - next[i]) * omega
          }
        }
      }
    }
    u = next
  }
  return u
}

/** Spread known values outwards so blends never meet an empty cell. */
function fill(values, known, w, h) {
  const stack = [{ v: values, k: known, w, h }]
  while (Math.max(stack.at(-1).w, stack.at(-1).h) > 2) {
    const a = stack.at(-1)
    const nw = Math.ceil(a.w / 2)
    const nh = Math.ceil(a.h / 2)
    const v = new Float32Array(nw * nh)
    const k = new Float32Array(nw * nh)
    for (let y = 0; y < a.h; y += 1) {
      for (let x = 0; x < a.w; x += 1) {
        const i = y * a.w + x
        const j = (y >> 1) * nw + (x >> 1)
        v[j] += a.v[i] * a.k[i]
        k[j] += a.k[i]
      }
    }
    for (let i = 0; i < v.length; i += 1) {
      if (k[i] > 0) {
        v[i] /= k[i]
        k[i] = 1
      }
    }
    stack.push({ v, k, w: nw, h: nh })
  }
  for (let l = stack.length - 2; l >= 0; l -= 1) {
    const a = stack[l]
    const p = stack[l + 1]
    for (let y = 0; y < a.h; y += 1) {
      for (let x = 0; x < a.w; x += 1) {
        const i = y * a.w + x
        if (!a.k[i]) {
          a.v[i] = p.v[(y >> 1) * p.w + (x >> 1)]
          a.k[i] = 1
        }
      }
    }
  }
  return values
}

/** Average the field down to a small, very soft copy: what it melts into. */
function soften(d, w, h, cell, sigma) {
  const k = Math.max(1, Math.round(sigma / cell / 2.4))
  const mw = Math.ceil(w / k)
  const mh = Math.ceil(h / k)
  const out = new Float32Array(mw * mh)
  const n = new Float32Array(mw * mh)
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const j = Math.floor(y / k) * mw + Math.floor(x / k)
      out[j] += d[y * w + x]
      n[j] += 1
    }
  }
  for (let i = 0; i < out.length; i += 1) out[i] /= n[i]
  return { data: blur(out, mw, mh, sigma / (cell * k)), w: mw, h: mh }
}

/** Paint draw(ctx) in black over the area `dom` (CSS px); return coverage. */
export function rasterise(draw, dom, cells) {
  const cell = Math.max(dom.w, dom.h) / cells
  const w = Math.ceil(dom.w / cell)
  const h = Math.ceil(dom.h / cell)
  const ss = 2
  const canvas = document.createElement('canvas')
  canvas.width = w * ss
  canvas.height = h * ss
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.scale(ss / cell, ss / cell)
  ctx.translate(-dom.x, -dom.y)
  ctx.fillStyle = '#000'
  ctx.strokeStyle = '#000'
  draw(ctx)
  const px = ctx.getImageData(0, 0, canvas.width, canvas.height).data
  const cov = new Uint8Array(w * h)
  const row = w * ss
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = (y * ss * row + x * ss) * 4 + 3
      cov[y * w + x] = (px[i] + px[i + 4] + px[i + row * 4] + px[i + row * 4 + 4]) >> 2
    }
  }
  return { cov, w, h, cell }
}

/**
 * L      how far the inflation reaches in from the edge, px
 * round  softness of the outer corners, px
 * close  gaps narrower than twice this are filled, and inner corners get this
 *        radius: two tubes that meet end in a soft fold, not a hairline
 * grow   px added all round
 */
export function inflate({ cov, w, h, cell }, { L = 400, round = 5, close = 0, grow = 0 } = {}) {
  const share = new Float32Array(w * h)
  for (let i = 0; i < share.length; i += 1) share[i] = cov[i] / 255
  let sharp = signedDistance(share, w, h)
  if (close > 0) {
    // swell by `close`, measure again, and shrink back
    const c = close / cell
    for (let i = 0; i < share.length; i += 1) share[i] = Math.min(1, Math.max(0, 0.5 - (sharp[i] - c)))
    sharp = signedDistance(share, w, h)
    for (let i = 0; i < sharp.length; i += 1) sharp[i] += c
  }
  for (let i = 0; i < sharp.length; i += 1) sharp[i] = sharp[i] * cell - grow
  const d = blur(sharp, w, h, round / cell)

  const inside = new Uint8Array(w * h)
  for (let i = 0; i < d.length; i += 1) inside[i] = d[i] < 0 ? 1 : 0
  const u = membrane(inside, w, h, cell, L)

  let q = new Float32Array(w * h)
  const known = new Float32Array(w * h)
  for (let i = 0; i < d.length; i += 1) {
    const depth = -d[i]
    if (depth > cell * 2.2) {
      q[i] = u[i] / depth
      known[i] = 1
    }
  }
  q = fill(q, known, w, h)
  q = blur(q, w, h, 5 / cell)

  const data = new Float32Array(w * h * 2)
  for (let i = 0; i < d.length; i += 1) {
    data[i * 2] = d[i]
    data[i * 2 + 1] = q[i]
  }
  const melt = soften(sharp, w, h, cell, Math.max(w, h) * cell * 0.03)
  let reach = 0
  for (let i = 0; i < melt.data.length; i += 1) reach = Math.max(reach, melt.data[i])
  return { data, w, h, melt: melt.data, mw: melt.w, mh: melt.h, reach }
}
