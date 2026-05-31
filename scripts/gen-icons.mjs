// Pure-Node PNG icon generator (no native deps). Draws the Dialed Dawg mark:
// diagonal brand gradient tile + bold "D" + lime accent dot.
import zlib from 'node:zlib'
import fs from 'node:fs'
import path from 'node:path'

const OUT = path.resolve('public/icons')
fs.mkdirSync(OUT, { recursive: true })

const lerp = (a, b, t) => a + (b - a) * t
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
const A = hex('#7c5cff'), B = hex('#39e6ff'), LIME = hex('#c6ff4a'), BG = hex('#0a0a0f')

function draw(size, { maskable = false } = {}) {
  const buf = Buffer.alloc(size * size * 4)
  const radius = maskable ? 0 : size * 0.22
  const cx = size / 2, cy = size / 2

  // "D" geometry (proportional to size)
  const m = size
  const barX0 = m * 0.29, barX1 = m * 0.40
  const top = m * 0.255, bot = m * 0.745
  const arcCx = m * 0.40, arcCy = m * 0.5
  const arcRout = m * 0.245, arcRin = m * 0.135
  const dotCx = m * 0.72, dotCy = m * 0.29, dotR = m * 0.05

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4
      // rounded-corner alpha
      let inside = true
      if (!maskable) {
        const rx = Math.min(x, size - 1 - x), ry = Math.min(y, size - 1 - y)
        if (rx < radius && ry < radius) {
          const dx = radius - rx, dy = radius - ry
          if (dx * dx + dy * dy > radius * radius) inside = false
        }
      }
      if (!inside) { buf[i + 3] = 0; continue }

      // gradient background
      const t = (x + y) / (2 * size)
      let r = lerp(BG[0], BG[0], 0), g = BG[1], b = BG[2]
      // darker brand tile base
      r = lerp(A[0], B[0], t) * 0.32 + BG[0] * 0.68
      g = lerp(A[1], B[1], t) * 0.32 + BG[1] * 0.68
      b = lerp(A[2], B[2], t) * 0.32 + BG[2] * 0.68

      // the "D" — white-ish with gradient tint
      const inBar = x >= barX0 && x <= barX1 && y >= top && y <= bot
      const dxA = x - arcCx, dyA = y - arcCy
      const dist = Math.sqrt(dxA * dxA + dyA * dyA)
      const inArc = x >= arcCx && dist <= arcRout && dist >= arcRin && y >= top && y <= bot
      if (inBar || inArc) {
        const gr = lerp(A[0], B[0], t), gg = lerp(A[1], B[1], t), gb = lerp(A[2], B[2], t)
        r = lerp(245, gr, 0.25); g = lerp(245, gg, 0.25); b = lerp(250, gb, 0.25)
      }

      // lime accent dot
      const dd = Math.hypot(x - dotCx, y - dotCy)
      if (dd <= dotR) { r = LIME[0]; g = LIME[1]; b = LIME[2] }

      buf[i] = r; buf[i + 1] = g; buf[i + 2] = b; buf[i + 3] = 255
    }
  }
  return encodePNG(buf, size, size)
}

// ---- minimal PNG encoder ----
function crc32(buf) {
  let c = ~0
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i]
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1))
  }
  return ~c >>> 0
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const t = Buffer.from(type, 'ascii')
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])))
  return Buffer.concat([len, t, data, crc])
}
function encodePNG(rgba, w, h) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4)
  ihdr[8] = 8; ihdr[9] = 6 // bit depth 8, color type RGBA
  const raw = Buffer.alloc((w * 4 + 1) * h)
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0
    rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4)
  }
  const idat = zlib.deflateSync(raw, { level: 9 })
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))])
}

fs.writeFileSync(path.join(OUT, 'icon-192.png'), draw(192))
fs.writeFileSync(path.join(OUT, 'icon-512.png'), draw(512))
fs.writeFileSync(path.join(OUT, 'icon-512-maskable.png'), draw(512, { maskable: true }))
fs.writeFileSync(path.resolve('public/apple-touch-icon.png'), draw(180, { maskable: true }))
console.log('icons generated ->', OUT)
