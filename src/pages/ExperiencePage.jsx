import Band from '../components/Band.jsx'
import Out from '../components/Out.jsx'
import { EDUCATION, EXPERIENCE, RECOGNITION, RESUME, SKILLS } from '../data.js'
import knit from '../knit.js'
import { TONE } from '../tones.js'
import { asset } from '../useHashRoute.js'

const BREAKS = [['EXPERIENCE']]

function Entries({ items }) {
  return (
    <ul className="jobs">
      {items.map((e) => (
        <li key={e.what} className={e.photo && 'seen'}>
          <p className="when">{e.when}</p>
          <div>
            <h3>{e.what}</h3>
            <p>{e.where}</p>
            {e.did && (
              <div className="did">
                {e.did.map((d) => (
                  <p key={d}>{knit(d)}</p>
                ))}
                {e.link && <p><Out href={e.link.href}>{e.link.label}</Out></p>}
              </div>
            )}
          </div>
          {e.photo && (
            <img src={asset(e.photo.src)} width={e.photo.w} height={e.photo.h} alt={e.photo.alt} loading="lazy" decoding="async" />
          )}
        </li>
      ))}
    </ul>
  )
}

export default function ExperiencePage() {
  return (
    <>
      <Band title="Experience" breaks={BREAKS} tone={TONE.experience} here="Experience" />
      <div className="sheet">
        <p className="lead">
          I am looking for a graduate or junior software engineering role.{' '}
          <span className="own">Wesley (Mingjuan) Wu, software engineer in Brisbane.</span>
        </p>
        <p className="pair">
          <a className="go main" href={asset(RESUME)} download>Download my résumé (PDF)</a>
        </p>
        {[
          ['Work', <Entries items={EXPERIENCE} />],
          ['Awards and speaking', <Entries items={RECOGNITION} />],
          ['Education', <Entries items={EDUCATION} />],
          [
            'Skills',
            <ul className="jobs">
              {SKILLS.map(([name, items]) => (
                <li key={name}>
                  <p className="when">{name}</p>
                  <p>{items}</p>
                </li>
              ))}
            </ul>,
          ],
        ].map(([name, body]) => (
          <section className="part part--wide" key={name} aria-label={name}>
            <h2>{name}</h2>
            {body}
          </section>
        ))}
        <nav className="after" aria-label="Keep going">
          <a className="go" href="#/work">See all my work</a>
          <a className="go main" href="#contact">Write to me</a>
        </nav>
      </div>
    </>
  )
}
