/** Keeps words like "real-time" in one piece at the end of a line. */
const knit = (text) => text.replace(/(\w-)(?=\w)/g, '$1\u2060')
export default knit
