import knit from '../knit.js'
import { TONE } from '../tones.js'

/* A tidy list of projects. The whole row is the link; it fills with the
 * project's own colour under the pointer. */
export default function Rows({ projects }) {
  return (
    <ul className="rows">
      {projects.map((p) => {
        const tone = TONE[p.slug]
        return (
          <li key={p.slug}>
            <a href={`#/work/${p.slug}`} style={{ '--bg': tone.bg, '--fg': tone.ink }}>
              <strong>{p.title}</strong>
              <span className="what">
                {knit(p.line)}
                {p.prize && <b className="prize">{p.prize}</b>}
              </span>
              <span className="year">{p.year}</span>
            </a>
          </li>
        )
      })}
    </ul>
  )
}
