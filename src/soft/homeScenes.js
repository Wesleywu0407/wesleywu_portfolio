import { balloon, drawTitle, lay, setTitle } from './letters.js'

/* Where everything on the home page goes, for any window, and how each big
 * object is drawn. One function decides both, so the words on the page and the
 * inflated things behind them always agree. All numbers are CSS px. */

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const BLACK = '#0d0d0f'

export const TONES = {
  name: { bg: '#9fd6ff', body: '#ff8a1f', ink: BLACK },
  veilcore: { bg: '#ff9d3b', body: '#ff5fa2', ink: BLACK },
  // behind a picture the body is the page's own colour, so no edge shows
  formosa: { bg: '#ffb9da', body: '#ffb9da', ink: BLACK },
  velvet: { bg: '#c3b1ff', body: '#c3b1ff', ink: BLACK },
  corox: { bg: '#3f5cf5', body: '#ffb9da', ink: '#ffffff' },
  hi: { bg: '#9fd6ff', body: '#ff8a1f', ink: BLACK },
}

/* Everything hangs on one grid of twelve columns, the same on every page: the
 * margin and the gutter here are --m and --g in site.css, where the pages use
 * the twelve in fours. There are three kinds of window:
 *   wide   lying down: words beside or below the object
 *   mid    square, or standing up: words below it, in two halves
 *   phone  everything in one column */
export const margin = (W) => Math.round(clamp(W * 0.028, 18, 60))
export const gutter = (W) => Math.round(clamp(W * 0.024, 16, 40))
export const modeOf = (W, H) => ((W >= 860 && W / H > 1.08) || W / H > 1.5 ? 'wide' : W > 700 ? 'mid' : 'phone')

/* `tall` holds the measured height of each block of words. Words end on the
 * bottom margin; the object above them gets everything that is left. `as` says
 * how a block is set (see "The words of a scene" in site.css):
 *   column  one under the other      row    headline left, details right
 *   beside  the same, with the headline up beside a short line of letters
 *   halves  headline and text left, the facts right
 *   split   as wide as the two things above it */
export function plan(W, H, tall = {}) {
  const mode = modeOf(W, H)
  const wide = mode === 'wide'
  const mid = mode === 'mid'
  const m = margin(W)
  const g = gutter(W)
  const avail = W - 2 * m
  const top = m + (H < 560 ? 34 : clamp(H * 0.055, 42, 60)) // the first line under the top bar
  const air = clamp(H * 0.05, 18, 54) // between an object and its words
  const p = { W, H, m, g, top, mode, text: {} }
  // the twelve columns, and the first one that starts at x or after it
  const line = (k) => m + ((k - 1) * (avail + g)) / 12
  const from = (x) => {
    for (let k = 1; k <= 12; k += 1) if (line(k) >= x - 1) return line(k)
    return x
  }
  const roomFor = (key, start = top) => Math.max(70, H - start - m - air - (tall[key] ?? 0))
  const rowGap = (h) => clamp(h * 0.042, 10, 34) // rows of letters must not touch, even when they swell
  // Words along the bottom. Returns the top of an object this high: it stays
  // close to its words, and most of what is left over is above it.
  const over = (key, height, start = top) => {
    p.text[key] = { left: m, right: m, bottom: m, as: mode === 'phone' ? 'column' : 'row' }
    const spare = Math.max(0, roomFor(key, start) - height)
    return start + spare - Math.min(spare * 0.4, air)
  }
  const drop = (t, y) => t.rows.forEach((r) => (r.base += y))
  const widthOf = (t, i) => lay(t.rows[i].text).width * t.cap * t.rows[i].sx
  // A long line and a short one: the long one fills the width, the short one
  // keeps the same letters.
  const fillFirst = (t) => {
    const sx = avail / (lay(t.rows[0].text).width * t.cap)
    t.rows.forEach((r) => (r.sx = sx))
  }
  const near = clamp(W * 0.03, 22, 60) // between an object and words beside it

  // ---- the name. Where two lines of it fill the window, the second one is
  // short and the headline sits beside it. Otherwise it is set in three.
  const foot = mid ? (tall.facts ?? 80) + air : 0 // the facts, along the bottom of a square window
  const two = !(mode === 'phone') && setTitle([['WESLEY', 'WU']], { x: m, y: 0, w: avail, h: H - top - m - foot, gap: clamp((H - top - m - foot) * 0.03, 12, 36), min: mid ? 0.6 : 0.78, max: 1.36 })
  if (!two || (mid && two.height < (H - top - m - foot) * 0.84)) {
    const h = roomFor('name')
    const box = { x: m, y: 0, w: avail, h, gap: rowGap(h), min: 0.72, max: 1.8 }
    p.name = setTitle([['WES', 'LEY', 'WU']], box)
    if (!p.name.full) fillFirst((p.name = setTitle([['WESLEY', 'WU']], box)))
    drop(p.name, over('name', p.name.height))
  } else {
    fillFirst(two)
    drop(two, H - m - foot - two.height)
    p.name = two
    const x = from(Math.max(line(7), m + widthOf(two, 1) + near))
    p.text.name = mid
      ? { left: m, right: m, bottom: m, as: 'beside', vars: { '--beside': `${x - m}px`, '--foot': `${air}px` } }
      : { left: x, right: m, bottom: m, as: 'column' }
  }

  // ---- Veilcore
  {
    const h = roomFor('veilcore')
    p.veilcore = setTitle(wide ? [['VEILCORE']] : [['VEILCORE'], ['VEIL', 'CORE']], { x: m, y: 0, w: avail, h, gap: rowGap(h), min: 0.74, max: 2.1 })
    drop(p.veilcore, over('veilcore', p.veilcore.height))
    if (mid) p.text.veilcore.as = 'halves'
  }

  // ---- the shop. Both signs fit in the picture, or only the second one does;
  // a shape in between would cut the first sign in half.
  {
    const whole = 1.32
    const half = 1.1
    if (W / H > 1.5) {
      const x = line(5)
      const w = W - m - x
      const h = Math.min(w / whole, H - top - m)
      p.formosa = { x, y: H - m - h, w, h }
      p.text.formosa = { left: m, width: x - g - m, bottom: m, as: 'column' }
    } else {
      const room = roomFor('formosa')
      let h = Math.min(room, avail / 0.8)
      if (avail / h < whole && avail / h > half) h = room > avail / half ? avail / half : avail / whole
      p.formosa = { x: m, y: over('formosa', h), w: avail, h }
    }
  }

  // ---- fifty phones and one big screen, together as wide as the page
  {
    const grid = (cols, x, y, pw, ph, gap) =>
      Array.from({ length: 50 }, (_, i) => ({ i, w: pw, h: ph, x: x + (i % cols) * (pw + gap), y: y + Math.floor(i / cols) * (ph + gap) }))
    const room = roomFor('velvet')
    if (wide) {
      // the one height at which a 16:9 screen and ten phones fill the width
      const gap = clamp(W * 0.0052, 4, 12)
      const area = Math.min(room, (avail - g - 4.84 * gap) * 0.355)
      const ph = (area - 4 * gap) / 5
      const pw = clamp((avail - area / 0.5625 - g - 9 * gap) / 10, ph * 0.52, ph * 0.66)
      const x0 = W - m - 10 * pw - 9 * gap
      if (x0 - m - area / 0.5625 < g + 60) {
        const y = over('velvet', area)
        p.velvet = { pads: grid(10, x0, y, pw, ph, gap), screen: { x: m, y, w: area / 0.5625, h: area }, y, h: area }
        // words under the screen, words under the phones
        Object.assign(p.text.velvet, { as: 'split', vars: { '--split': `${x0 - m - g}px` } })
      } else {
        // too low a window for that, such as a phone on its side: only the
        // phones, as high as the window, with the words beside them
        const h = H - top - m
        const each = (h - 4 * gap) / 5
        const across = Math.min(each * 0.66, (W - m - line(6) - 9 * gap) / 10)
        const x = W - m - 10 * across - 9 * gap
        p.velvet = { pads: grid(10, x, top, across, each, gap), screen: null, y: top, h }
        p.text.velvet = { left: m, width: x - near - m, bottom: m, as: 'column' }
      }
    } else {
      const gap = mode === 'phone' ? 3 : 5
      const between = 12
      const full = avail * 0.5625
      let made = null
      for (const cols of [10, 25]) {
        const rows = 50 / cols
        const pw = (avail - (cols - 1) * gap) / cols
        const ph = Math.min(pw * 2.02, (room - full - between - (rows - 1) * gap) / rows)
        if (ph < pw * 1.3) continue
        const height = full + between + rows * ph + (rows - 1) * gap
        const y = over('velvet', height)
        made = { screen: { x: m, y, w: avail, h: full }, pads: grid(cols, m, y + full + between, pw, ph, gap), y, h: height }
        break
      }
      if (!made) {
        const pw = (avail - 9 * gap) / 10
        const ph = Math.min(pw * 2.02, (room - 4 * gap) / 5)
        const height = 5 * ph + 4 * gap
        const y = over('velvet', height)
        made = { screen: null, pads: grid(10, m, y, pw, ph, gap), y, h: height }
      }
      p.velvet = made
    }
  }

  // ---- the star: R up, 0.82 R down, 0.95 R to each side
  if (wide) {
    const R = Math.min((H - top - m) / 1.82, W * 0.28)
    p.corox = { R, cx: m + R * 0.95, cy: H - m - 0.82 * R }
    p.text.corox = { left: from(m + R * 1.9 + near), right: m, bottom: m, as: 'column' }
  } else {
    const R = Math.min(avail / 1.9, roomFor('corox') / 1.82)
    over('corox', 1.82 * R)
    p.corox = { R, cx: W / 2, cy: top + (roomFor('corox') - 1.82 * R) / 2 + R } // it floats midway
  }

  // ---- say hi
  if (mid) {
    // two rows down the whole window, and the words beside the short one
    const h = H - 2 * m
    const t = setTitle([['SAY', 'HI']], { x: m, y: 0, w: avail, h, gap: rowGap(h), min: 0.72, max: 1.3 })
    fillFirst(t)
    drop(t, H - m - t.height)
    p.hi = t
    p.text.hi = { left: from(Math.max(line(7), m + widthOf(t, 1) + near)), right: m, bottom: m, as: 'column' }
  } else {
    const h = roomFor('hi', m)
    const box = { x: m, y: 0, w: avail, h, gap: rowGap(h), min: 0.72, max: 1.7 }
    p.hi = setTitle([['SAY HI']], box)
    if (!wide) {
      // on a phone, two lines, each as wide as it will go
      const t = setTitle([['SAY', 'HI']], box)
      const fill = t.rows.map((r) => avail / (lay(r.text).width * t.cap))
      if (fill[0] <= box.max) {
        t.rows.forEach((r, i) => (r.sx = Math.min(box.max, fill[i])))
        p.hi = t
      }
    }
    drop(p.hi, over('hi', p.hi.height, m))
  }
  return p
}

const panel = (ctx, { x, y, w, h }, r) => {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fill()
}

function star(ctx, { R, cx, cy }) {
  ctx.beginPath()
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const r = i % 2 ? R * 0.52 : R * 0.95
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
  }
  ctx.closePath()
  ctx.lineJoin = 'round'
  ctx.lineWidth = R * 0.1
  ctx.fill()
  ctx.stroke()
}

const sharpness = () => Math.min(2, globalThis.devicePixelRatio || 1)

/** All fifty phones and the big screen, laid out as one picture. */
function printPads({ pads, screen, y, h }, W, art) {
  if (!art.phones || !art.screen) return null
  const k = sharpness()
  const c = document.createElement('canvas')
  c.width = Math.round(W * k)
  c.height = Math.round(h * k)
  const ctx = c.getContext('2d')
  ctx.scale(k, k)
  ctx.translate(0, -y)
  ctx.imageSmoothingQuality = 'high'
  if (screen) {
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(art.screen, screen.x, screen.y, screen.w, screen.h)
    ctx.imageSmoothingEnabled = true
  }
  // The test screenshot is ten phones across, each 160 x 342 at 1600 px wide,
  // with a 19 px caption above every one.
  const t = art.phones.naturalWidth / 1600
  for (const b of pads) {
    const tall = Math.min(315, (156 * b.h) / b.w)
    const sy = Math.floor(b.i / 10) * 342 + 19 + (315 - tall) * 0.42
    ctx.drawImage(art.phones, ((b.i % 10) * 160 + 2) * t, sy * t, 156 * t, tall * t, b.x, b.y, b.w, b.h)
  }
  return c
}

// Which part of the 1920 x 1200 street to show: from just left of the first
// sign when both signs fit, otherwise the second shop, with its sign centred.
function shopCrop(w, h) {
  const across = Math.min(1, w / h / 1.6)
  const down = Math.min(1, (1.6 * h) / w)
  const x = Math.min(1 - across, across > 0.79 ? 0.14 : 0.726 - across / 2)
  return [x, (1 - down) / 2, across, down]
}

/** Scene specs for the stage. `art` holds the loaded pictures and the clip. */
export function homeScenes(getPlan, art) {
  const title = (key) => ({
    ...TONES[key],
    build() {
      const t = getPlan()[key]
      return { ...balloon(t), draw: (ctx) => drawTitle(ctx, t) }
    },
  })
  return [
    title('name'),
    title('veilcore'),
    {
      ...TONES.formosa,
      matte: 0.55,
      build() {
        const { formosa: f } = getPlan()
        const r = clamp(f.w * 0.055, 16, 60)
        return {
          L: clamp(f.w * 0.075, 26, 90), round: r * 0.2,
          draw: (ctx) => panel(ctx, f, r),
          print: { source: art.shop, rect: f, crop: shopCrop(f.w, f.h) },
        }
      },
    },
    {
      ...TONES.velvet,
      matte: 0.4,
      build() {
        const { W, velvet: v } = getPlan()
        const b = v.pads[0]
        return {
          L: clamp(b.w * 0.5, 5, 34), round: clamp(b.w * 0.07, 0.8, 5),
          draw(ctx) {
            if (v.screen) panel(ctx, v.screen, clamp(v.screen.w * 0.036, 10, 34))
            for (const q of v.pads) panel(ctx, q, b.w * 0.24)
          },
          print: {
            source: printPads(v, W, art),
            rect: { x: 0, y: v.y, w: W, h: v.h },
            live: v.screen && { video: art.round, x: v.screen.x, y: v.screen.y - v.y, w: v.screen.w, h: v.screen.h, k: sharpness() },
          },
          // Touch one and every other one gives at the same spot.
          sync(x, y) {
            const all = v.screen ? [v.screen, ...v.pads] : v.pads
            const hit = all.find((q) => x > q.x - 4 && x < q.x + q.w + 4 && y > q.y - 4 && y < q.y + q.h + 4)
            if (!hit) return null
            const fx = (x - hit.x) / hit.w
            const fy = (y - hit.y) / hit.h
            return all.map((q) => [q.x + fx * q.w, q.y + fy * q.h, q === v.screen ? q.h * 0.34 : Math.max(14, b.w * 0.62), q === v.screen ? 0.5 : 0.3])
          },
        }
      },
    },
    {
      ...TONES.corox,
      matte: 0.25,
      build() {
        const { corox: s } = getPlan()
        const h = s.R * 1.98
        return {
          L: s.R * 0.3, round: s.R * 0.03, close: s.R * 0.09,
          draw: (ctx) => star(ctx, s),
          print: { source: art.film, still: art.poster, rect: { x: s.cx - h * 1.6 * 0.46, y: s.cy - s.R * 1.04, w: h * 1.6, h } },
        }
      },
    },
    title('hi'),
  ]
}
