// Build a labelled contact sheet of Commons files to pick photos visually.
// Usage: node scripts/contact-sheet.mjs out.jpg "File:A.jpg" "File:B.jpg" ...
import sharp from 'sharp'
import { fileInfo } from './commons-lib.mjs'

const [, , out, ...titles] = process.argv
const infos = await fileInfo(titles, 360)
const W = 360
const H = 240
const cols = 4
const tiles = []
for (const [i, f] of infos.entries()) {
  const res = await fetch(f.thumb, { headers: { 'User-Agent': 'dalat-oi/1.0 (travel guide)' } })
  if (!res.ok) continue
  const buf = Buffer.from(await res.arrayBuffer())
  const img = await sharp(buf).resize(W, H, { fit: 'cover' }).toBuffer()
  const label = Buffer.from(
    `<svg width="${W}" height="24"><rect width="100%" height="100%" fill="black" opacity="0.7"/><text x="6" y="17" font-size="14" fill="white" font-family="sans-serif">${i}</text></svg>`,
  )
  tiles.push({ input: img, left: (i % cols) * W, top: Math.floor(i / cols) * H })
  tiles.push({ input: label, left: (i % cols) * W, top: Math.floor(i / cols) * H })
  console.log(i, f.title)
}
const rows = Math.ceil(infos.length / cols)
await sharp({ create: { width: cols * W, height: rows * H, channels: 3, background: '#222' } })
  .composite(tiles)
  .jpeg({ quality: 70 })
  .toFile(out)
