#!/usr/bin/env node
/** Generates PWA icons and the Open Graph image from the pine mark and the hero photo. */
import sharp from 'sharp'
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'public/icons')
mkdirSync(out, { recursive: true })
const PINE = 'M12 0 L18 8 H15 L20.5 15 H16.5 L23 24 H13.4 V28 H10.6 V24 H1 L7.5 15 H3.5 L9 8 H6 Z'
const icon = (size, pad, radius) => {
  const s = (size - pad * 2) / 28
  const x = (size - 24 * s) / 2
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="#183D32"/><path transform="translate(${x} ${pad}) scale(${s})" fill="#FAF8F2" d="${PINE}"/></svg>`,
  )
}
await sharp(icon(192, 36, 40)).png().toFile(join(out, 'icon-192.png'))
await sharp(icon(512, 96, 104)).png().toFile(join(out, 'icon-512.png'))
await sharp(icon(512, 140, 0)).png().toFile(join(out, 'icon-maskable-512.png'))
await sharp(icon(180, 34, 0)).png().toFile(join(out, 'apple-touch-icon.png'))

// OG image: hero photo + forest gradient + wordmark
const hero = join(root, 'public/images/hero-mist-town-1600.webp')
const overlay = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.35" stop-color="#0F1813" stop-opacity="0"/><stop offset="1" stop-color="#0F1813" stop-opacity="0.82"/></linearGradient></defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <path transform="translate(64 448) scale(2.4)" fill="#FAF8F2" d="${PINE}"/>
  <text x="140" y="520" font-family="Georgia, 'Times New Roman', serif" font-size="88" fill="#FAF8F2">Đà Lạt Ơi!</text>
  <text x="66" y="580" font-family="Segoe UI, Arial, sans-serif" font-size="30" fill="#E8DFCF">Một chút bình yên giữa thành phố ngàn hoa</text>
</svg>`)
await sharp(readFileSync(hero)).resize(1200, 630, { fit: 'cover', position: 'centre' }).composite([{ input: overlay }]).jpeg({ quality: 82, mozjpeg: true }).toFile(join(root, 'public/og-image.jpg'))
console.log('icons + og-image written')
