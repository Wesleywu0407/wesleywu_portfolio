import { inflate } from './field.js'

self.onmessage = ({ data: { id, raster, opts } }) => {
  const f = inflate(raster, opts)
  self.postMessage({ id, f }, [f.data.buffer, f.melt.buffer])
}
