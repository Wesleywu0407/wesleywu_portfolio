import { useLayoutEffect, useRef, useState } from 'react'
import Bar from './Bar.jsx'
import fingers from '../soft/fingers.js'
import { margin, modeOf } from '../soft/homeScenes.js'
import { balloon, capFor, drawTitle, loadFace, setTitle } from '../soft/letters.js'
import { createStage } from '../soft/stage.js'
import setPageColour from '../pageColour.js'

/* The top of every page but the home page: its name, inflated, on its own
 * colour. `breaks` lists the ways the name may be set, e.g.
 * [['CLUB VELVET'], ['CLUB', 'VELVET']], the preferred way first. */
export default function Band({ title, breaks, tone, here }) {
  const el = useRef(null)
  const [losses, setLosses] = useState(0) // begin again once, then go plain
  const key = breaks.map((b) => b.join('/')).join('|')

  useLayoutEffect(() => {
    const holder = el.current.querySelector('.band-soft')
    const canvas = holder.appendChild(document.createElement('canvas'))
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    setPageColour(tone.bg)
    const stage = losses < 2 && createStage(canvas, { still: media.matches, onLost: () => setLosses((n) => n + 1) })
    if (!stage) {
      el.current.classList.add('band--flat')
      canvas.remove()
      return undefined
    }
    let off = false

    const scene = {
      ...tone,
      build({ W, H }) {
        const m = margin(W)
        const top = m + (H < 380 ? 34 : 42)
        const h = H - top - m
        const mode = modeOf(W, innerHeight)
        const cap = capFor(mode, innerHeight, W - 2 * m) * (mode === 'mid' ? 0.66 : 0.86) // a step down from the home page
        const t = setTitle(breaks, { x: m, y: top, w: W - 2 * m, h, cap })
        const drop = h - t.height
        t.rows.forEach((r) => (r.base += drop))
        return { ...balloon(t), draw: (ctx) => drawTitle(ctx, t) }
      },
    }
    const size = () => stage.size(canvas.clientWidth, canvas.clientHeight)
    const look = () => stage.play(!document.hidden && canvas.getBoundingClientRect().bottom > 0)
    const hand = fingers(stage, {
      over: (t) => t instanceof Element && Boolean(t.closest('.band')) && !t.closest('.bar'),
      origin: () => {
        const r = canvas.getBoundingClientRect()
        return [r.left, r.top]
      },
    })
    let was = 0
    let timer = 0
    const onResize = () => {
      const next = `${canvas.clientWidth}x${canvas.clientHeight}`
      if (next === was) return
      was = next
      clearTimeout(timer)
      timer = setTimeout(size, 120)
    }
    loadFace().then(() => {
      if (off) return
      was = `${canvas.clientWidth}x${canvas.clientHeight}`
      size()
      stage.set([scene])
      look()
    })
    addEventListener('resize', onResize)
    addEventListener('scroll', look, { passive: true })
    document.addEventListener('visibilitychange', look)
    return () => {
      off = true
      clearTimeout(timer)
      removeEventListener('resize', onResize)
      removeEventListener('scroll', look)
      document.removeEventListener('visibilitychange', look)
      hand.destroy()
      stage.destroy()
      canvas.remove()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tone, losses])

  return (
    <div className="band" ref={el} style={{ '--bg': tone.bg, '--fg': tone.ink }}>
      <div className="band-soft" aria-hidden="true" />
      <Bar here={here} />
      <h1 className="sr-only">{title}</h1>
    </div>
  )
}
