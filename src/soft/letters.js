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
const GAP = 0.085 // between letters
const LEAD = 0.14 // between lines; they must not touch, even when they swell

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

function drawLegs(ctx, { stem, legs }, x, base, cap) {
  const half = (stem / 2) * cap
  const top = base - cap
  for (const [x0, y0, x1, y1] of legs) {
    ctx.beginPath()
    ctx.moveTo(x + x0 * cap - half, top + y0 * cap)
    ctx.lineTo(x + x0 * cap + half, top + y0 * cap)
    ctx.lineTo(x + x1 * cap + half, top + y1 * cap)
    ctx.lineTo(x + x1 * cap - half, top + y1 * cap)
    ctx.closePath()
    ctx.fill()
  }
}

/** Draw a line with its capitals standing on `base`. */
export function drawLine(ctx, text, x, base, cap) {
  ctx.font = `400 ${cap / capRatio()}px ${FACE}`
  ctx.textBaseline = 'alphabetic'
  for (const g of lay(text).glyphs) {
    const left = x + g.x * cap
    if (DRAWN[g.ch]) drawLegs(ctx, DRAWN[g.ch], left, base, cap)
    else ctx.fillText(g.ch, left + g.ink * cap, base)
  }
}

/* The letters keep their own proportions and are the same height everywhere:
 * big enough to poke, small enough to leave the page room to breathe. The
 * longest name on the home page takes two thirds of a window that lies down,
 * and most of one that stands up. */
export const capFor = (mode, H, avail) =>
  Math.min(H * 0.23, mode === 'wide' ? (avail * 0.68) / lay('WESLEY WU').width : (avail * (mode === 'mid' ? 0.84 : 1)) / lay('VEILCORE').width)

/* Set a title in a box, no higher than `cap`. `ways` lists possible line
 * breaks, the preferred one first: a later one is only used when it lets the
 * letters be clearly bigger. */
export function setTitle(ways, { x, y, w, h, cap: most }) {
  let best = null
  for (const lines of ways) {
    const n = lines.length
    const cap = Math.min(most, h / (n + (n - 1) * LEAD), ...lines.map((t) => w / lay(t).width))
    if (!best || cap > best.cap * 1.3) best = { lines, cap }
  }
  const { lines, cap } = best
  const rows = lines.map((text, i) => ({ text, base: y + cap + i * cap * (1 + LEAD) }))
  return { cap, x, rows, height: cap * (lines.length + (lines.length - 1) * LEAD) }
}

export const drawTitle = (ctx, { cap, x, rows }) => rows.forEach((r) => drawLine(ctx, r.text, x, r.base, cap))

/** How a title inflates (see field.js). */
export const balloon = ({ cap }) => ({
  L: 400,
  round: clamp(cap * 0.019, 1.5, 8),
  close: clamp(cap * 0.024, 1.5, 10),
  grow: cap * 0.005,
})
