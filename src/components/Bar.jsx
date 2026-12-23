/* The top line of every page. It belongs to the coloured part and scrolls away
 * with it, so it never sits on top of anything being read. */
export default function Bar({ here, home }) {
  const links = [
    ['Work', '#/work'],
    ['Experience', '#/experience'],
    ['Contact', '#contact'],
  ]
  return (
    <header className="bar">
      {home ? (
        <p>
          <span className="first">Software engineer in Brisbane</span>
          <span className="later">Wesley Wu, software engineer in Brisbane</span>
          <span className="phone">Wesley Wu</span>
        </p>
      ) : (
        <a href="#/">Wesley Wu</a>
      )}
      <nav aria-label="Main">
        {links.map(([label, href]) => (
          <a key={label} href={href} aria-current={here === label ? 'page' : undefined}>
            {label}
          </a>
        ))}
      </nav>
    </header>
  )
}
