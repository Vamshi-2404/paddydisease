// OpenCV-style half-pixel bilinear resize, BGR channel order
function pixels(img) {
  const c = document.createElement('canvas'),
    w = c.width = img.naturalWidth,
    h = c.height = img.naturalHeight
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0)
  const data = ctx.getImageData(0, 0, w, h).data,
    x = []
  for (let y = 0; y < 32; y++)
    for (let j = 0; j < 32; j++) {
      const u = (j + .5) * w / 32 - .5,
        v = (y + .5) * h / 32 - .5,
        a = u % 1,
        b = v % 1
      for (let z = 2; z >= 0; z--) {
        const p = 4 * (Math.floor(v) * w + Math.floor(u)) + z
        // Clamp the second sample at the right and bottom image edges.
        const dx = Math.floor(u) < w - 1 ? 4 : 0
        const dy = Math.floor(v) < h - 1 ? w * 4 : 0
        const top = (1 - a) * data[p] + a * data[p + dx]
        const bottom = (1 - a) * data[p + dy] + a * data[p + dy + dx]
        x.push(Math.round((1 - b) * top + b * bottom) / 255)
      }
    }
  return x
}
async function infer(img) {
  let x = pixels(img),
    n = 32,
    depth = 3,
    pos = 0
  const res = await fetch('assets/models/leaf.bin')
  if (!res.ok) throw Error()
  const model = new Float32Array(await res.arrayBuffer())
  if (model.length !== 82614) throw Error()

  function take(size) {
    return model.subarray(pos, pos += size)
  }
  for (const [k, s, count] of [
      [5, 1, 25],
      [5, 2, 50],
      [3, 2, 70]
    ]) {
    const weights = take(k * k * depth * count),
      bias = take(count),
      pad = Math.floor((k - s) / 2),
      m = n / s / 2
    const out = new Float32Array(m * m * count)
    for (let i = 0; i < m * 2; i++)
      for (let j = 0; j < m * 2; j++) {
        const tmp = Float64Array.from(bias)
        for (let r = 0; r < k; r++)
          for (let c = 0; c < k; c++) {
            const y = i * s + r - pad,
              u = j * s + c - pad
            if (y < 0 || y >= n || u < 0 || u >= n) continue
            let p = (r * k + c) * depth * count
            for (let d = 0; d < depth; d++) {
              const v = x[(y * n + u) * depth + d]
              for (let o = 0; o < count; o++) tmp[o] += v * weights[p++]
            }
          }
        const base = ((i >> 1) * m + (j >> 1)) * count
        for (let o = 0; o < count; o++) out[base + o] = Math.max(out[base + o], tmp[o])
      }
    if (s === 2) {
      const scale = take(count),
        offset = take(count)
      for (let t = 0; t < out.length; t++) out[t] = out[t] * scale[t % count] + offset[t % count]
    }
    x = out;
    n = m;
    depth = count
  }
  for (const count of [100, 100, 4]) {
    const weights = take(x.length * count),
      out = Float64Array.from(take(count))
    for (let i = 0; i < x.length; i++)
      for (let j = 0; j < count; j++) out[j] += x[i] * weights[i * count + j]
    x = count === 4 ? out : out.map(v => Math.max(0, v))
  }
  const exp = x.map(v => Math.exp(v - Math.max(...x)))
  return Array.from(exp, v => v / exp.reduce((a, b) => a + b))
}
