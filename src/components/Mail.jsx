import { useEffect, useRef, useState } from 'react'

/* The address is a real mailto link; the button beside it copies it, for
 * anyone whose mail does not open from the browser. */
export default function Mail({ address }) {
  const [said, setSaid] = useState('')
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address)
      setSaid('Copied')
    } catch {
      setSaid('Select the address to copy it')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setSaid(''), 2400)
  }

  return (
    <p className="mail">
      <a className="go main" href={`mailto:${address}`}>{address}</a>
      <button type="button" className="go" onClick={copy}>
        <span aria-live="polite">{said || 'Copy the address'}</span>
      </button>
    </p>
  )
}
