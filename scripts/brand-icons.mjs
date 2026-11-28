/**
 * Rasterize the AI-APS glyph mark into the shipped icon and installer assets.
 *
 * The identity is purely typographic: a geometric "A" on the product's brand
 * blue. No rasterizer is available in this workspace, so the script draws the
 * letter from three stroked segments and emits PNG/ICO bytes directly.
 */
import { writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

const BG = [0x1c, 0x42, 0xaf]
const FG = [0xff, 0xff, 0xff]

/** Distance from a point to a segment plus the clamped projection parameter. */
function segmentDistance(px, py, ax, ay, bx, by) {
  const dx = bx - ax
  const dy = by - ay
  const lengthSquared = dx * dx + dy * dy
  const raw = lengthSquared === 0 ? 0 : ((px - ax) * dx + (py - ay) * dy) / lengthSquared
  const t = Math.max(0, Math.min(1, raw))
  return { distance: Math.hypot(px - (ax + t * dx), py - (ay + t * dy)), overhang: Math.abs(raw - t) }
}

/** Butt-capped stroke coverage for one segment. */
function strokeCoverage(px, py, ax, ay, bx, by, half, edge) {
  const { distance, overhang } = segmentDistance(px, py, ax, ay, bx, by)
  const radial = (half - distance) / edge + 0.5
  const cap = 1 - overhang / (edge / 2)
  return Math.max(0, Math.min(1, Math.min(radial, cap)))
}

/** Glyph coverage at normalized coordinates (0..1 in both axes). */
function glyphCoverage(x, y, stroke) {
  const apexX = 0.5
  const apexY = 0.2
  const footY = 0.8
  const half = stroke / 2
  const edge = 1.5 / 512
  return Math.max(
    strokeCoverage(x, y, apexX, apexY, 0.22, footY, half, edge),
    strokeCoverage(x, y, apexX, apexY, 0.78, footY, half, edge),
    strokeCoverage(x, y, 0.33, 0.63, 0.67, 0.63, half, edge),
    // Flat apex bridge: two butt-capped legs meeting at a point would leave a
    // V notch that no font would draw.
    strokeCoverage(x, y, 0.445, apexY + 0.012, 0.555, apexY + 0.012, half, edge),
  )
}

/** Rounded-rectangle coverage for a tile background. */
function tileCoverage(x, y, radius) {
  if (radius <= 0) return 1
  const dx = Math.max(radius - x, 0, x - (1 - radius))
  const dy = Math.max(radius - y, 0, y - (1 - radius))
  return Math.hypot(dx, dy) <= radius ? 1 : 0
}

/**
 * Paint one asset: brand-blue background (optionally rounded) with a centered mark.
 * @param width - pixel width.
 * @param height - pixel height.
 * @param options - corner radius ratio, glyph inset, and background alpha.
 */
function render(width, height, options = {}) {
  const { radiusRatio = 0.22, inset = 0, background = true } = options
  const pixels = Buffer.alloc(width * height * 4)
  const radius = radiusRatio * Math.min(width, height)
  const box = Math.min(width, height) * (1 - inset * 2)
  const originX = (width - box) / 2
  const originY = (height - box) / 2
  const stroke = box * 0.115
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const alpha = background ? tileCoverage((x + 0.5) / width, (y + 0.5) / height, radius / width) : 0
      const gx = (x + 0.5 - originX) / box
      const gy = (y + 0.5 - originY) / box
      const glyph = gx >= 0 && gx <= 1 && gy >= 0 && gy <= 1 ? glyphCoverage(gx, gy, stroke / box) : 0
      const offset = (y * width + x) * 4
      for (let channel = 0; channel < 3; channel += 1) {
        pixels[offset + channel] = Math.round(BG[channel] * (1 - glyph) + FG[channel] * glyph)
      }
      pixels[offset + 3] = Math.round(255 * alpha)
    }
  }
  return encodePng(width, height, pixels)
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n += 1) {
    let c = n
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c >>> 0
  }
  return table
})()

function crc32(buffer) {
  let c = 0xffffffff
  for (const byte of buffer) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([length, body, crc])
}

function encodePng(width, height, rgba) {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0)
  header.writeUInt32BE(height, 4)
  header[8] = 8
  header[9] = 6
  const stride = width * 4
  const raw = Buffer.alloc((stride + 1) * height)
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride)
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

/** Wrap a PNG payload in an ICO container. */
function encodeIco(png, size) {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(1, 4)
  const entry = Buffer.alloc(16)
  entry[0] = size >= 256 ? 0 : size
  entry[1] = size >= 256 ? 0 : size
  entry.writeUInt16LE(1, 4)
  entry.writeUInt16LE(32, 6)
  entry.writeUInt32LE(png.length, 8)
  entry.writeUInt32LE(22, 12)
  return Buffer.concat([header, entry, png])
}

const png = [
  ['apps/web/public/icon-192.png', 192, 192, {}],
  ['apps/web/public/icon-512.png', 512, 512, {}],
  ['apps/web/public/icon-maskable-512.png', 512, 512, { inset: 0.1 }],
  ['apps/web/public/apple-touch-icon.png', 180, 180, { inset: 0.06 }],
  ['apps/desktop/resources/icon.png', 512, 512, {}],
  ['apps/desktop/resources/icon-macos.png', 1024, 1024, {}],
  ['apps/desktop/resources/icon-windows.png', 512, 512, {}],
  ['apps/desktop/installer/assets/brand.png', 600, 196, { radiusRatio: 0, inset: 0.16 }],
  ['apps/desktop/installer/assets/brand-2x.png', 1200, 392, { radiusRatio: 0, inset: 0.16 }],
  ['apps/desktop/installer/assets/brand-dark.png', 600, 196, { radiusRatio: 0, inset: 0.16 }],
  ['apps/desktop/installer/assets/brand-dark-2x.png', 1200, 392, { radiusRatio: 0, inset: 0.16 }],
  ['apps/desktop/installer/assets/uninstaller-sidebar.png', 164, 314, { radiusRatio: 0, inset: 0.28 }],
]

for (const [path, width, height, options] of png) {
  writeFileSync(path, render(width, height, options))
  console.log('png', path, `${width}x${height}`)
}

writeFileSync('apps/desktop/resources/tray-windows.ico', encodeIco(render(32, 32), 32))
console.log('ico apps/desktop/resources/tray-windows.ico 32')
