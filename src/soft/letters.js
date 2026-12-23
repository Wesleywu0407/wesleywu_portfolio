/* Balloon lettering. Anton is the base, set glyph by glyph on its ink so the
 * gaps are even. The letters with slanted legs are drawn here instead: the
 * font's own notches are too narrow to survive being inflated. */
export const FACE = 'Anton'

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

// Legs as [x at the top, y at the top, x at the foot, y at the foot], centre
// lines, in units of the cap height.
const DRAWN = {
  W: { width: 1.02, stem: 0.2, legs: [[0.1, 0, 0.305, 1], [0.51, 0, 0.305, 1], [0.51, 0, 0.715, 1], [0.92, 0, 0.715, 1]] },
  V: { width: 0.66, stem: 0.205, legs: [[0.103, 0, 0.33, 1], [0.557, 0, 0.33, 1]] },
  Y: { width: 0.68, stem: 0.205, legs: [[0.103, 0, 0.34, 0.66], [0.577, 0, 0.34, 0.66], [0.34, 0.5, 0.34, 1]] },
  N: { width: 0.7, stem: 0.19, legs: [[0.095, 0, 0.095, 1], [0.12, 0, 0.58, 1], [0.605, 0, 0.605, 1]] },
  M: { width: 0.94, stem: 0.19, legs: [[0.095, 0, 0.095, 1], [0.13, 0, 0.47, 0.8], [0.81, 0, 0.47, 0.8], [0.845, 0, 0.845, 1]] },
}
/* Four legs run together when a line is squeezed. So W is drawn a second time,
 * lighter and with deeper notches, and a squeezed W lies between the two. */
const SQUEEZED = {
  W: { stem: 0.16, legs: [[0.08, 0, 0.29, 1], [0.495, 0, 0.33, 1], [0.525, 0, 0.69, 1], [0.94, 0, 0.73, 1]] },
}
function legsOf(ch, sx) {
  const a = DRAWN[ch]
  const b = SQUEEZED[ch]
  const t = b ? clamp((0.9 - sx) / 0.28, 0, 1) : 0
  const mix = (u, v) => u + (v - u) * t
  return t ? { stem: mix(a.stem, b.stem), legs: a.legs.map((leg, i) => leg.map((v, j) => mix(v, b.legs[i][j]))) } : a
}
const GAP = 0.085

/** Wait for the lettering font. Nothing may be measured before this. */
export async function loadFace() {
  for (let i = 0; i < 40; i += 1) {
    const got = await document.fonts.load(`400 100px ${FACE}`, 'SLEAHICOR').catch(() => [])
    if (got.length) return true
    await new Promise((r) => setTimeout(r, 75))
  }
  return false
}

const probe = () => (probe.ctx ??= document.createElement('canvas').getContext('2d'))
let ratio = 0
function capRatio() {
  if (!ratio) {
    const ctx = probe()
    ctx.font = `400 1000px ${FACE}`
    ratio = ctx.measureText('H').actualBoundingBoxAscent / 1000
  }
  return ratio
}

const laid = new Map()
/** A line set at cap height 1: its glyphs and its width. */
export function lay(text) {
  if (laid.has(text)) return laid.get(text)
  const ctx = probe()
  const cap = capRatio() * 1000
  ctx.font = `400 1000px ${FACE}`
  let x = 0
  const glyphs = []
  for (const ch of text) {
    if (ch === ' ') {
      x += 0.24
      continue
    }
    const m = DRAWN[ch] ? null : ctx.measureText(ch)
    const width = m ? (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / cap : DRAWN[ch].width
    glyphs.push({ ch, x, ink: m ? m.actualBoundingBoxLeft / cap : 0 })
    x += width + GAP
  }
  const line = { glyphs, width: x - GAP }
  laid.set(text, line)
  return line
}

function drawLegs(ctx, { stem, legs }, x, base, cap, sx) {
  const half = (stem / 2) * cap
  const top = base - cap
  for (const [x0, y0, x1, y1] of legs) {
    ctx.beginPath()
    ctx.moveTo(x + (x0 * cap - half) * sx, top + y0 * cap)
    ctx.lineTo(x + (x0 * cap + half) * sx, top + y0 * cap)
    ctx.lineTo(x + (x1 * cap + half) * sx, top + y1 * cap)
    ctx.lineTo(x + (x1 * cap - half) * sx, top + y1 * cap)
    ctx.closePath()
    ctx.fill()
  }
}

/** Draw a line with its capitals standing on `base`; sx widens it. */
export function drawLine(ctx, text, x, base, cap, sx = 1) {
  const size = cap / capRatio()
  for (const g of lay(text).glyphs) {
    const left = x + g.x * cap * sx
    if (DRAWN[g.ch]) {
      drawLegs(ctx, legsOf(g.ch, sx), left, base, cap, sx)
      continue
    }
    ctx.save()
    ctx.translate(left, base)
    ctx.scale(sx, 1)
    ctx.font = `400 ${size}px ${FACE}`
    ctx.textBaseline = 'alphabetic'
    ctx.fillText(g.ch, g.ink * cap, 0)
    ctx.restore()
  }
}

/* Choose how to set a title in a box: `ways` lists possible line breaks. The
 * lines are widened or narrowed to one shared width, so the block has straight
 * sides; only when their lengths are too different is each set as wide as it
 * will go. A way that reaches both sides of the box beats one that does not;
 * after that, the one that covers the most of it wins. */
export function setTitle(ways, { x, y, w, h, gap = 20, min = 0.86, max = 1.22 }) {
  let best = null
  for (const lines of ways) {
    const room = (h - gap * (lines.length - 1)) / lines.length
    const cap = Math.min(room, ...lines.map((t) => w / (lay(t).width * min)))
    if (cap <= 0) continue
    const own = lines.map((t) => lay(t).width * cap)
    const block = Math.min(w, ...own.map((o) => o * max))
    const even = block > w * 0.6 && own.every((o) => o * min <= block + 1)
    const across = own.map((o) => Math.min(max, (even ? block : w) / o))
    const area = lines.reduce((a, t, i) => a + lay(t).width * across[i] * cap * cap, 0)
    const fill = Math.min(1, ...own.map((o, i) => (o * across[i]) / w))
    const full = fill > 0.985
    const score = area * fill
    if (!best || (full === best.full ? score > best.score * 1.06 : full)) best = { lines, cap, across, score, full }
  }
  const { lines, cap, across, full } = best
  const rows = lines.map((text, i) => ({ text, base: y + cap + i * (cap + gap), sx: across[i] }))
  return { cap, x, rows, full, height: cap * lines.length + gap * (lines.length - 1) }
}

export const drawTitle = (ctx, { cap, x, rows }) => rows.forEach((r) => drawLine(ctx, r.text, x, r.base, cap, r.sx))

/** How a title inflates (see field.js). Squeezed letters have narrower gaps, so
 * less of them is closed. */
export const balloon = ({ cap, rows }) => ({
  L: 400,
  round: clamp(cap * 0.019, 2.5, 8),
  close: clamp(cap * 0.024, 2.5, 10) * Math.min(1, ...rows.map((r) => r.sx / 0.9)),
  grow: cap * 0.005,
})
