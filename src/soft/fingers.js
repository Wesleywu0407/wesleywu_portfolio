const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

// How far the page follows a pull: all the way at first, then less and less.
const MOST = 240
const stretch = (dx, dy) => {
  const d = Math.hypot(dx, dy)
  const k = MOST / (MOST + d)
  return [dx * k, dy * k]
}

/* Mouse, pen and touch, turned into dents and pulls on a stage. A pointer that
 * passes over leaves a small dimple behind it. Pressed, it takes hold: the
 * page follows, stretches, and springs back when it is let go.
 *
 * over(target)  is this spot part of the soft page?
 * origin()      where the canvas sits in the window right now, [x, y]
 * onHold(x, y)  a press began, in canvas px; onLift() it ended */
export default function fingers(stage, { over, origin, onHold, onLift }) {
  let from = null // the last place seen
  let grip = null // where the press began
  const hand = { met: false, touching: false }

  hand.touch = (x, y, down) => {
    const [ox, oy] = origin()
    if (from && !down) stage.press(x - ox, y - oy, clamp((x - from[0]) * 7, -420, 420), clamp((y - from[1]) * 7, -420, 420), 0, 74)
    if (down && !grip) {
      grip = [x, y]
      onHold?.(x - ox, y - oy)
    }
    from = [x, y]
    if (down) {
      const pull = stretch(x - grip[0], y - grip[1])
      stage.finger(x - ox, y - oy, 84, 72 + Math.hypot(...pull) * 0.8, pull)
    } else stage.finger(x - ox, y - oy, 30, 56)
  }
  const letGo = () => {
    if (!grip) return
    grip = null
    onLift?.()
  }
  hand.lift = () => {
    from = null
    letGo()
    stage.finger()
  }

  const onMove = (e) => {
    if (e.pointerType === 'touch') return
    if (!grip && !over(e.target)) {
      if (from) hand.lift()
      return
    }
    hand.met = true
    hand.touch(e.clientX, e.clientY, Boolean(grip) && e.buttons > 0)
    if (grip && !e.buttons) letGo()
  }
  const onDown = (e) => {
    if (e.pointerType === 'touch' || e.button !== 0 || !over(e.target) || e.target.closest?.('a, button')) return
    hand.met = true
    from = null
    hand.touch(e.clientX, e.clientY, true)
  }
  const onUp = (e) => {
    if (e.pointerType === 'touch' || !grip) return
    letGo()
    const [ox, oy] = origin()
    stage.finger(e.clientX - ox, e.clientY - oy, 30, 56)
  }
  // Touch events, not pointer events: they keep coming while the page scrolls.
  const onTouch = (e) => {
    hand.touching = e.touches.length > 0
    if (!hand.touching) {
      hand.lift()
      return
    }
    if (!over(e.target) || e.target.closest?.('a, button')) return
    hand.met = true
    if (e.type === 'touchstart') {
      from = null
      letGo()
    }
    hand.touch(e.touches[0].clientX, e.touches[0].clientY, true)
  }

  const passive = { passive: true }
  const doc = document.documentElement
  const TOUCH = ['touchstart', 'touchmove', 'touchend', 'touchcancel']
  addEventListener('pointermove', onMove, passive)
  addEventListener('pointerdown', onDown, passive)
  addEventListener('pointerup', onUp, passive)
  addEventListener('blur', hand.lift)
  doc.addEventListener('pointerleave', hand.lift)
  for (const t of TOUCH) addEventListener(t, onTouch, passive)
  hand.destroy = () => {
    removeEventListener('pointermove', onMove)
    removeEventListener('pointerdown', onDown)
    removeEventListener('pointerup', onUp)
    removeEventListener('blur', hand.lift)
    doc.removeEventListener('pointerleave', hand.lift)
    for (const t of TOUCH) removeEventListener(t, onTouch)
  }
  return hand
}
