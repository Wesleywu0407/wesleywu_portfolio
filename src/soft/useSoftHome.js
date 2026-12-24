import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import setPageColour from '../pageColour.js'
import fingers from './fingers.js'
import { homeScenes, plan, TONES } from './homeScenes.js'
import { loadFace } from './letters.js'
import { createStage } from './stage.js'

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const LAST = 4 // the last scene of the opening walk
const HI = 5 // "say hi", at the foot of the page
const VELVET = 3
const TONE = [TONES.name, TONES.veilcore, TONES.formosa, TONES.velvet, TONES.corox, TONES.hi]

const picture = (src) =>
  new Promise((ok) => {
    const i = new Image()
    i.onload = () => ok(i)
    i.onerror = () => ok(null)
    i.src = src
  })

/* Ties the soft stage to the home page: scrolling moves it from scene to
 * scene, pointers press it, and the words come and go with the objects. */
export default function useSoftHome(art) {
  const root = useRef(null)
  const goTo = useRef(() => {})
  const [flat, setFlat] = useState(false) // no WebGL: a plain page instead
  const [losses, setLosses] = useState(0) // begin again once, then go plain
  // The clip plays by itself unless the visitor pauses it, or asked their
  // system for less motion.
  const [held, setHeld] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const paused = useRef(held)

  useLayoutEffect(() => {
    const el = root.current
    // A fresh canvas each time: a graphics context cannot be started twice.
    const holder = el.querySelector('.soft')
    const canvas = holder.appendChild(document.createElement('canvas'))
    const walk = el.querySelector('.walk')
    const pin = el.querySelector('.pin')
    const hi = el.querySelector('.hi')
    const texts = [...el.querySelectorAll('[data-scene]')]
    const film = el.querySelector('.film-source')
    const round = el.querySelector('.round-source')
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    let off = false
    let layout = null

    const stage =
      losses < 2 &&
      createStage(canvas, { still: media.matches, onFrame: (at) => dress(at), onLost: () => setLosses((n) => n + 1) })
    if (!stage) {
      canvas.remove()
      for (const t of texts) t.removeAttribute('style')
      delete el.dataset.at
      setFlat(true)
      goTo.current = (i) => texts[i]?.scrollIntoView()
      return undefined
    }

    // ---- laying out ------------------------------------------------------
    const put = (t, { left, right, width, top, as, vars = {} }) => {
      t.dataset.as = as
      t.style.left = `${left}px`
      t.style.right = right === undefined ? 'auto' : `${right}px`
      t.style.width = width === undefined ? 'auto' : `${width}px`
      t.style.top = `${top}px`
      for (const [name, value] of Object.entries(vars)) t.style.setProperty(name, value)
    }
    // Objects take the room the words leave, and the words are set to line up
    // with the objects, so go round until both agree.
    const measure = () => {
      const tall = {}
      for (const t of texts) tall[t.dataset.scene] = t.offsetHeight
      return tall
    }
    const place = () => {
      let tall = {}
      for (let turn = 0; turn < 4; turn += 1) {
        layout = plan(pin.clientWidth, pin.clientHeight, tall)
        el.style.setProperty('--m', `${layout.m}px`)
        el.style.setProperty('--g', `${layout.g}px`)
        for (const t of texts) put(t, layout.text[t.dataset.scene])
        const next = measure()
        if (Object.keys(next).every((k) => next[k] === tall[k])) break
        // no swinging between two answers: from the third turn, room only shrinks
        tall = turn < 2 ? next : Object.fromEntries(Object.keys(next).map((k) => [k, Math.max(next[k], tall[k])]))
      }
    }

    // Words fade with their object: gone before it floods, back once it is up.
    let now = -1
    const dress = (at) => {
      texts.forEach((t, i) => {
        const d = Math.abs(at - i)
        const a = media.matches ? Number(Math.round(at) === i) : clamp(1.16 - d * 5.4, 0, 1)
        t.style.opacity = a.toFixed(3)
        t.style.setProperty('--slide', `${((i - at) * 90).toFixed(1)}px`)
        t.style.pointerEvents = a > 0.5 ? 'auto' : 'none'
      })
      const n = Math.round(at)
      if (n === now) return
      now = n
      el.style.setProperty('--ink', TONE[n].ink)
      el.dataset.at = n
      el.querySelectorAll('.dots button').forEach((b, i) => (i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')))
      if (n >= 1 && round.preload !== 'auto') round.preload = 'auto'
      if (n >= 2 && film.preload !== 'auto') film.preload = 'auto'
      if (n !== VELVET) round.pause()
      if (n === LAST && !paused.current) film.play().catch(() => {})
      else film.pause()
    }

    // ---- scrolling -------------------------------------------------------
    let settling = 0
    let resizing = 0
    let home = 0
    let lastY = scrollY
    let onHi = false
    let shift = 0
    let p = 0
    let hand = null
    const unit = () => pin.offsetHeight
    const read = () => {
      const u = unit()
      const y = scrollY
      const end = walk.offsetTop + LAST * u
      const top = hi.getBoundingClientRect().top
      const showHi = top < innerHeight && y > end + u * 0.5
      const visible = showHi || y < end + u
      shift = showHi ? top : -Math.max(0, y - end)
      holder.style.transform = shift ? `translate3d(0, ${shift.toFixed(1)}px, 0)` : 'none'
      p = clamp((y - walk.offsetTop) / u, 0, LAST)
      if (showHi !== onHi) {
        onHi = showHi
        stage.jump(showHi ? HI : LAST)
      }
      if (!showHi) stage.go(p)
      stage.play(visible && !document.hidden)
      el.dataset.over = visible ? 'soft' : 'paper'
      setPageColour(visible ? TONE[showHi ? HI : Math.round(p)].bg : '#ffffff')
    }
    // Come to rest on a scene, in the direction the visitor was going.
    const settle = () => {
      const at = (scrollY - walk.offsetTop) / unit()
      if (hand?.touching || media.matches || at > LAST + 0.02 || at < 0) return
      if (Math.abs(at - Math.round(at)) < 0.004) {
        home = Math.round(at)
        return
      }
      const moved = at - home
      if (Math.abs(moved) >= 0.1) home = clamp(moved > 0 ? Math.ceil(at) : Math.floor(at), 0, LAST)
      goTo.current(home)
    }
    const restSoon = () => {
      clearTimeout(settling)
      settling = setTimeout(settle, 130)
    }
    const onScroll = () => {
      const v = scrollY - lastY
      lastY = scrollY
      if (Math.abs(v) < innerHeight * 0.8) stage.slosh(clamp(-v * 1.1, -46, 46))
      read()
      restSoon()
    }
    goTo.current = (i) => {
      home = clamp(i, 0, LAST)
      scrollTo({ top: walk.offsetTop + home * unit(), behavior: media.matches ? 'auto' : 'smooth' })
    }
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.defaultPrevented) return
      if (scrollY > walk.offsetTop + unit() * LAST + 2 || e.target.closest?.('input, textarea, select')) return
      const dir = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key]
      if (!dir || home + dir > LAST) return // past the last scene the page simply scrolls
      e.preventDefault()
      goTo.current(home + dir)
    }
    // Tabbing into words that are out of sight brings their scene.
    const onFocus = (e) => {
      const i = texts.findIndex((t) => t.contains(e.target))
      if (i >= 0 && i <= LAST && i !== Math.round(p)) goTo.current(i)
    }

    // ---- fingers ---------------------------------------------------------
    hand = fingers(stage, {
      over: (target) => el.dataset.over === 'soft' && !(target instanceof Element && target.closest('.paper, .bar')),
      origin: () => [0, shift],
      // Club Velvet's own rule: hold a phone and the crowd sneaks, let go and
      // it freezes.
      onHold(x, y) {
        if (Math.round(stage.at()) === VELVET && stage.tied(x, y)) round.play().catch(() => {})
      },
      onLift() {
        round.pause()
        restSoon()
      },
    })

    // Until someone touches it, an unseen finger shows that it gives.
    let ghost = 0
    let ghostRaf = 0
    const haunt = () => {
      ghost = setTimeout(haunt, 4600)
      if (hand.met || document.hidden || el.dataset.over !== 'soft' || media.matches) return
      const at = Math.round(stage.at())
      if (Math.abs(stage.at() - at) > 0.02 || !stage.ready(at)) return
      const { m, W, name, veilcore, formosa: f, velvet, corox: s, hi: h } = layout
      const across = (t) => {
        const y = t.rows[0].base - t.cap * 0.45
        return [m + 20, y, W - m, y - t.cap * 0.14]
      }
      const path = [
        across(name),
        across(veilcore),
        [f.x + f.w * 0.15, f.y + f.h * 0.6, f.x + f.w * 0.85, f.y + f.h * 0.4],
        null,
        [s.cx - s.R * 0.6, s.cy - s.R * 0.1, s.cx + s.R * 0.6, s.cy + s.R * 0.1],
        across(h),
      ][at]
      const pad = velvet.pads[24]
      const t0 = performance.now()
      const run = (t) => {
        const k = (t - t0) / (path ? 1500 : 1300)
        if (k >= 1 || hand.met) {
          if (!hand.met) hand.lift()
          return
        }
        if (path) {
          const e = k * k * (3 - 2 * k)
          hand.touch(path[0] + (path[2] - path[0]) * e, path[1] + (path[3] - path[1]) * e + Math.sin(k * 9) * 16 + shift, false)
        } else hand.touch(pad.x + pad.w / 2, pad.y + pad.h * 0.62, true)
        ghostRaf = requestAnimationFrame(run)
      }
      hand.lift()
      ghostRaf = requestAnimationFrame(run)
    }

    // ---- setting up ------------------------------------------------------
    let was = ''
    const key = () => `${pin.clientWidth}x${pin.clientHeight}x${holder.clientHeight}`
    const size = () => {
      was = key()
      place()
      stage.size(holder.clientWidth, holder.clientHeight)
      read()
    }
    const onResize = () => {
      if (key() === was) return read()
      clearTimeout(resizing)
      resizing = setTimeout(size, 120)
    }
    const start = async () => {
      dress(clamp(Math.round((scrollY - walk.offsetTop) / unit()), 0, LAST))
      await Promise.all([loadFace(), document.fonts.load('600 40px Switzer').catch(() => {})])
      if (off) return
      size()
      const loaded = { film, round }
      stage.set(homeScenes(() => layout, loaded))
      p = clamp((scrollY - walk.offsetTop) / unit(), 0, LAST)
      home = Math.round(p)
      stage.jump(p)
      onHi = false // so that read() moves on to "say hi" if that is where we are
      read()
      stage.warm(onHi ? HI : home)
      stage.warm(Math.min(LAST, home + 1))
      ghost = setTimeout(haunt, 1700)
      const [shop, phones, screen, poster] = await Promise.all([art.shop, art.phones, art.screen, art.poster].map(picture))
      if (off) return
      Object.assign(loaded, { shop, phones, screen, poster })
      for (const i of [2, 3, 4, 0, 1, HI]) {
        if (off) return
        stage.refresh(i, i === 2 || i === 3)
        await new Promise((r) => setTimeout(r, 90))
      }
    }
    start()

    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onResize)
    addEventListener('keydown', onKey)
    document.addEventListener('visibilitychange', read)
    el.addEventListener('focusin', onFocus)
    return () => {
      off = true
      clearTimeout(settling)
      clearTimeout(resizing)
      clearTimeout(ghost)
      cancelAnimationFrame(ghostRaf)
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onResize)
      removeEventListener('keydown', onKey)
      document.removeEventListener('visibilitychange', read)
      el.removeEventListener('focusin', onFocus)
      hand.destroy()
      stage.destroy()
      canvas.remove()
    }
  }, [art, losses])

  const toggleFilm = useCallback(() => {
    const film = root.current.querySelector('.film-source')
    paused.current = !paused.current
    setHeld(paused.current)
    if (paused.current) film.pause()
    else film.play().catch(() => {})
  }, [])

  return { root, flat, held, toggleFilm, goTo: useCallback((i) => goTo.current(i), []) }
}
