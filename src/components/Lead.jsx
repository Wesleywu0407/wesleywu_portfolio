import knit from '../knit.js'

/** The opening of a page: its first sentence stands out, the rest follows. */
export default function Lead({ children }) {
  const [first, ...rest] = children.split(/(?<=\.) (?=[A-Z])/)
  return (
    <p className="lead">
      {knit(first)}
      {rest.length > 0 && <span> {knit(rest.join(' '))}</span>}
    </p>
  )
}
