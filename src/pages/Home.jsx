import { useMemo } from 'react'
import { EMAIL, PROJECTS, RESUME, SOCIALS } from '../data.js'
import { COROX, FORMOSA, HERO, HI, VEILCORE, VELVET, WHY } from '../home.js'
import knit from '../knit.js'
import { TONES } from '../soft/homeScenes.js'
import useSoftHome from '../soft/useSoftHome.js'
import { asset } from '../useHashRoute.js'
import Bar from '../components/Bar.jsx'
import Mail from '../components/Mail.jsx'
import Out from '../components/Out.jsx'
import Rows from '../components/Rows.jsx'

const ON_STAGE = ['veilcore', 'formosa-bauhaus', 'club-velvet', 'corox']
const SCENES = ['Wesley Wu', VEILCORE.name, FORMOSA.name, VELVET.name, COROX.name]
const MORE = PROJECTS.filter((p) => !ON_STAGE.includes(p.slug))

// `main` is the one solid button of a scene; every other link is underlined.
function Go({ link, main }) {
  const look = main ? 'go main' : 'go'
  return link.out ? <Out className={look} href={link.href}>{link.label}</Out> : <a className={look} href={link.href}>{link.label}</a>
}

// Colours for the plain page shown when there is no WebGL.
const tone = (key) => ({ '--bg': TONES[key].bg, '--fg': TONES[key].ink, '--on': TONES[key].ink === '#ffffff' ? '#0d0d0f' : '#fff' })

export default function Home() {
  const art = useMemo(
    () => ({
      shop: asset('work/formosa-bauhaus/00-store-front.webp'),
      phones: asset('work/club-velvet/01-fifty-phones.webp'),
      screen: asset('work/club-velvet/02-big-screen.webp'),
      poster: asset('work/corox/00-star-keeper.webp'),
    }),
    [],
  )
  const { root, flat, held, toggleFilm, goTo } = useSoftHome(art)

  return (
    <div className={`home${flat ? ' flat' : ''}`} ref={root}>
      <Bar onHome={() => goTo(0)} />
      <div className="soft" aria-hidden="true" />

      <div className="walk">
        <div className="pin">
          <nav className="dots" aria-label="On this page">
            {SCENES.map((name, i) => (
              <button type="button" key={name} onClick={() => goTo(i)} title={name}>
                <span className="sr-only">{name}</span>
              </button>
            ))}
          </nav>
          <section className="words words--name" data-scene="name" style={tone('name')} aria-labelledby="t-name">
            <p className="plain" aria-hidden="true">Wesley Wu</p>
            <h1 className="sr-only" id="t-name">Wesley Wu</h1>
            <p className="head loud">
              {HERO.role}
            </p>
            <div className="small">
              <ul>
                <li><strong>{HERO.open}</strong></li>
                {HERO.facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <div className="pair">
                <Go link={HERO.link} main />
                <Go link={{ label: 'Résumé', href: asset(RESUME), out: true }} />
                <Go link={HERO.code} />
              </div>
            </div>
          </section>

          <section className="words words--veilcore" data-scene="veilcore" style={tone('veilcore')} aria-labelledby="t-veilcore">
            <p className="plain" aria-hidden="true">{VEILCORE.name}</p>
            <div className="head">
              <p className="named">{VEILCORE.label}</p>
              <h2 className="loud" id="t-veilcore">
                <span className="sr-only">{VEILCORE.name}. </span>
                {VEILCORE.title}
              </h2>
            </div>
            <div className="told">
              <p>{VEILCORE.text}</p>
              <Go link={VEILCORE.link} main />
            </div>
            <ul className="proof">
              {VEILCORE.facts.map(([what, where]) => (
                <li key={what}>
                  <strong>{what}</strong>
                  <span>{knit(where)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="words words--formosa" data-scene="formosa" style={tone('formosa')} aria-labelledby="t-formosa">
            {flat && <div className="plain"><img src={art.shop} alt="A 3D street with two shopfronts, Bauhaus and Formosa, and a character walking towards the door." /></div>}
            <div className="head">
              <p className="named">{FORMOSA.name}</p>
              <h2 className="loud" id="t-formosa">{FORMOSA.title}</h2>
            </div>
            <div className="told">
              <p>{FORMOSA.text}</p>
              <p className="won">
                <strong><Out href={FORMOSA.award.href}>{FORMOSA.award.what}</Out></strong>
                <span>{FORMOSA.award.where}</span>
              </p>
              <Go link={FORMOSA.link} main />
            </div>
          </section>

          <section className="words words--velvet" data-scene="velvet" style={tone('velvet')} aria-labelledby="t-velvet">
            {flat && <div className="plain"><img src={art.screen} alt="The big screen: a crowd of pixel people outside a club called Club Velvet." /></div>}
            <div className="head">
              <p className="named">{VELVET.name}</p>
              <h2 className="loud" id="t-velvet">{VELVET.title}</h2>
            </div>
            <div className="told">
              <p>{VELVET.text}</p>
              <Go link={VELVET.link} main />
            </div>
            <video
              className="round-source"
              src={asset('work/club-velvet/round.mp4')}
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
              tabIndex={-1}
            />
          </section>

          <section className="words words--corox" data-scene="corox" style={tone('corox')} aria-labelledby="t-corox">
            {flat && <div className="plain"><img src={art.poster} alt="A gecko in a space helmet, from the film The Star Keeper." /></div>}
            <div className="head">
              <p className="named">{COROX.name}</p>
              <h2 className="loud" id="t-corox">{COROX.title}</h2>
            </div>
            <div className="told">
              <p>{COROX.text}</p>
              <p className="pair">
                <Go link={COROX.link} main />
                {!flat && (
                  <button type="button" className="go" onClick={toggleFilm} aria-pressed={held}>
                    {held ? 'Play the clip' : 'Pause the clip'}
                  </button>
                )}
              </p>
            </div>
            <video
              className="film-source"
              src={asset('work/corox/00-star-keeper.mp4')}
              poster={asset('work/corox/00-star-keeper.webp')}
              muted
              loop
              playsInline
              preload="metadata"
              aria-label="A clip from The Star Keeper: a gecko in a space helmet reaches for a glowing star."
              tabIndex={-1}
            />
          </section>
        </div>
      </div>

      <div className="paper">
        <section aria-labelledby="t-more">
          <h2 className="loud" id="t-more">More things I’ve built</h2>
          <Rows projects={MORE} />
        </section>
        <section className="why" aria-label="How I work">
          <p className="loud">{WHY.line}</p>
          <p className="pair">
            <Go link={{ label: 'See my experience', href: '#/experience' }} main />
            <Go link={{ label: 'See all my work', href: '#/work' }} />
          </p>
        </section>
      </div>

      <section className="hi" id="contact" aria-labelledby="t-hi">
        <div className="words words--hi" data-scene="hi" style={tone('hi')}>
          <h2 className="sr-only" id="t-hi">Say hi</h2>
          <p className="head loud">
            {HI.line} <span className="faint">{HI.ask}</span>
          </p>
          <div className="told">
            <Mail address={EMAIL} />
            <p className="pair">
              {SOCIALS.map((s) => (
                <Go key={s.name} link={{ label: s.name, href: s.url, out: true }} />
              ))}
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
