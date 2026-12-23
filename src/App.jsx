import { useEffect, useRef } from 'react'
import Home from './pages/Home.jsx'
import WorkPage from './pages/WorkPage.jsx'
import ExperiencePage from './pages/ExperiencePage.jsx'
import ProjectPage from './pages/ProjectPage.jsx'
import { PROFILE, PROJECTS } from './data.js'
import useHashRoute from './useHashRoute.js'

const TITLES = { work: 'Work', experience: 'Experience' }

export default function App() {
  const route = useHashRoute()
  const main = useRef(null)
  const first = useRef(true)
  const key = route.name === 'project' ? route.slug : route.name

  // Remember how far down each page was left, and when a link was last used,
  // so that Back returns to the place and a link starts at the top.
  const spots = useRef({})
  const clicked = useRef(-1e9)
  useEffect(() => {
    const save = () => {
      spots.current[key] = scrollY
    }
    const onClick = (e) => {
      if (e.target.closest?.('a[href^="#"]')) clicked.current = performance.now()
    }
    addEventListener('scroll', save, { passive: true })
    addEventListener('click', onClick, true)
    return () => {
      removeEventListener('scroll', save)
      removeEventListener('click', onClick, true)
    }
  }, [key])

  // The title follows the page. Coming to the home page from another one
  // honours an anchor such as #contact.
  useEffect(() => {
    const project = route.name === 'project' && PROJECTS.find((p) => p.slug === route.slug)
    const title = project ? project.title : TITLES[route.name]
    document.title = title ? `${title} · ${PROFILE.name}` : `${PROFILE.name}, ${PROFILE.role} in Brisbane`
    if (first.current) {
      first.current = false
      return
    }
    const anchor = document.getElementById(location.hash.slice(1))
    const back = performance.now() - clicked.current > 900
    if (anchor) anchor.scrollIntoView()
    else scrollTo(0, back ? (spots.current[key] ?? 0) : 0)
    if (!anchor) main.current?.focus({ preventScroll: true })
  }, [key, route.name, route.slug])

  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          main.current?.focus()
        }}
      >
        Skip to content
      </a>
      <main id="main" ref={main} tabIndex={-1} key={key}>
        {route.name === 'home' && <Home />}
        {route.name === 'work' && <WorkPage />}
        {route.name === 'experience' && <ExperiencePage />}
        {route.name === 'project' && <ProjectPage slug={route.slug} />}
      </main>
    </>
  )
}
