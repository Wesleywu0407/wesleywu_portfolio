/* The menu: one soft white bar that stays at the top of every page. The page
 * you are on is filled with that page's colour, and writing to Wesley is the
 * one solid button. */
const LINKS = [
  ['Work', '#/work'],
  ['Experience', '#/experience'],
]

export default function Bar({ here, onHome }) {
  return (
    <header className="bar">
      <a className="me" href="#/" onClick={onHome}>
        Wesley<span> Wu</span>
      </a>
      <nav aria-label="Main">
        {LINKS.map(([label, href]) => (
          <a key={label} href={href} aria-current={here === label ? 'page' : undefined}>
            {label}
          </a>
        ))}
        <a className="write" href="#contact">Contact</a>
      </nav>
    </header>
  )
}
