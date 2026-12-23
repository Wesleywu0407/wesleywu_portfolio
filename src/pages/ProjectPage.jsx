import Band from '../components/Band.jsx'
import Lead from '../components/Lead.jsx'
import Out from '../components/Out.jsx'
import { PROJECTS } from '../data.js'
import knit from '../knit.js'
import { TONE } from '../tones.js'
import { asset } from '../useHashRoute.js'

// How a title may be set in balloon letters: on one line, or broken in two.
const OWN = { veilcore: ['VEIL', 'CORE'], runespire: ['RUNE', 'SPIRE'] }
const ways = ({ slug, title }) => {
  const t = title.toUpperCase()
  const parts = OWN[slug] ?? t.split(' ')
  return parts.length > 1 ? [[t], parts] : [[t]]
}

function Shot({ shot }) {
  return (
    <figure className={shot.shape}>
      {shot.video ? (
        <video src={asset(shot.src)} poster={asset(shot.poster)} aria-label={shot.alt} controls muted loop playsInline preload="none" />
      ) : (
        <img src={asset(shot.src)} alt={shot.alt} loading="lazy" decoding="async" />
      )}
      <figcaption>{shot.caption}</figcaption>
    </figure>
  )
}

function Lost() {
  return (
    <>
      <Band title="Page not found" breaks={[['LOST']]} tone={TONE.lost} />
      <div className="sheet">
        <p className="lead">There is no project at this address.</p>
        <nav className="after" aria-label="Keep going">
          <a className="go" href="#/work">See all my work</a>
          <a className="go" href="#/">Go to the first page</a>
        </nav>
      </div>
    </>
  )
}

export default function ProjectPage({ slug }) {
  const index = PROJECTS.findIndex((p) => p.slug === slug)
  const p = PROJECTS[index]
  if (!p) return <Lost />

  const next = PROJECTS[(index + 1) % PROJECTS.length]
  const facts = [
    ['My part', p.part],
    ['Made with', p.made],
    ['Year', p.year],
  ].filter(([, v]) => v)

  return (
    <article>
      <Band title={p.title} breaks={ways(p)} tone={TONE[slug]} here="Work" />
      <div className="sheet" style={{ '--bg': TONE[slug].bg, '--fg': TONE[slug].ink }}>
        <Lead>{p.lead}</Lead>
        {p.won && (
          <p className="won medal">
            <strong>{p.wonUrl ? <Out href={p.wonUrl}>{p.won[0]}</Out> : p.won[0]}</strong>
            <span>{knit(p.won[1])}</span>
          </p>
        )}
        {(p.liveUrl || p.sourceUrl) && (
          <p className="pair">
            {p.liveUrl && <Out className="go main" href={p.liveUrl}>{p.liveLabel ?? 'Open the site'}</Out>}
            {p.sourceUrl && <Out className="go" href={p.sourceUrl}>Read the code</Out>}
          </p>
        )}

        <dl className="facts">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>

        {p.steps && (
          <section className="steps" aria-labelledby="t-steps">
            <h2 id="t-steps">How it works</h2>
            <ol>
              {p.steps.map(([what, how]) => (
                <li key={what}>
                  <strong>{what}</strong>
                  <span>{knit(how)}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {p.hard && (
          <section className="part" aria-labelledby="t-hard">
            <h2 id="t-hard">The hard part</h2>
            <p className="say">{knit(p.hard)}</p>
          </section>
        )}

        {p.points && (
          <section className="part" aria-labelledby="t-points">
            <h2 id="t-points">{p.pointsTitle}</h2>
            <div>
              <ul className="points">
                {p.points.map((h) => (
                  <li key={h}>{knit(h)}</li>
                ))}
              </ul>
              {p.note && <p className="note">{p.note}</p>}
            </div>
          </section>
        )}

        {p.note && !p.points && <p className="note">{p.note}</p>}

        {p.shots && (
          <section className={`shots shots--${Math.min(p.shots.length, 3)}`} aria-label="Pictures">
            {p.shots.map((s) => (
              <Shot key={s.src} shot={s} />
            ))}
          </section>
        )}

        <nav className="after" aria-label="More projects">
          <a className="go" href="#/work">See all my work</a>
          <a className="go main" href={`#/work/${next.slug}`}>Next: {next.title}</a>
        </nav>
      </div>
    </article>
  )
}
