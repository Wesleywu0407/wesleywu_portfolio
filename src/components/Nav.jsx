import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { NAV_LINKS } from '../data.js'

function BrisbaneClock() {
  const [time, setTime] = useState('')
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-AU', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Australia/Brisbane',
    })
    const update = () => setTime(fmt.format(new Date()))
    update()
    const id = setInterval(update, 10_000)
    return () => clearInterval(id)
  }, [])
  return <span className="clock">BNE {time} AEST</span>
}

export default function Nav() {
  const [open, setOpen] = useState(false)
  // The bar slides away while the page scrolls down, so it never sits on top
  // of the text being read, and comes back on the first scroll up.
  const [away, setAway] = useState(false)
  const [settled, setSettled] = useState(false)
  // Back on screen part-way down the page, it gets a plain backing so it can
  // be read over whatever is underneath.
  const [solid, setSolid] = useState(false)
  const reduce = useReducedMotion()
  const toggleRef = useRef(null)
  const panelRef = useRef(null)

  const close = useCallback(() => setOpen(false), [])

  // Escape closes, and background scrolling is frozen while the panel is up.
  useEffect(() => {
    if (!open) return undefined

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        close()
        toggleRef.current?.focus()
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)
    panelRef.current?.querySelector('a')?.focus()

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, close])

  useEffect(() => {
    const done = setTimeout(() => setSettled(true), 1200)
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (y < 80 || y < last - 6) setAway(false)
      else if (y > last + 6) setAway(true)
      setSolid(y >= 80)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      clearTimeout(done)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  // A wider viewport gets the inline links back, so drop the panel with it.
  useEffect(() => {
    const media = window.matchMedia('(min-width: 721px)')
    const sync = () => media.matches && close()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [close])

  return (
    <>
      <motion.header
        className={solid ? 'nav nav--solid' : 'nav'}
        initial={{ y: -60, opacity: 0 }}
        animate={away && !open ? { y: -90, opacity: 0 } : { y: 0, opacity: 1 }}
        transition={
          settled
            ? { duration: reduce ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }
            : { duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }
        }
        // Keyboard users reach the links by tabbing: bring the bar back for them.
        onFocusCapture={() => setAway(false)}
      >
        <div className="nav-inner">
          <a href="#top" className="brand" data-cursor="TOP">Wesley Wu</a>

          <nav className="nav-links" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href}>{link.label}</a>
            ))}
          </nav>

          <BrisbaneClock />

          <button
            type="button"
            className="nav-toggle"
            ref={toggleRef}
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </motion.header>

      {/* Deliberately outside the blended header: mix-blend-mode on an ancestor
          would wash out the panel's solid ink background. */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="mobile-menu"
            ref={panelRef}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <nav aria-label="Mobile">
              {NAV_LINKS.map((link) => (
                <a key={link.href} href={link.href} onClick={close}>
                  {link.label}
                </a>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
