// Colours everything outside the page itself: the overscroll area, and on
// phones the strips behind the browser's own bars. Set directly on the elements
// because iOS Safari does not repaint them when only a custom property changes.
export default function setPageColour(colour) {
  document.documentElement.style.backgroundColor = colour
  document.body.style.backgroundColor = colour
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colour)
}
