// Download openly licensed photos from Wikimedia Commons, convert to responsive WebP,
// and record author/license for attribution.
//
//   node scripts/fetch-images.mjs            # shared images (scripts/images.manifest.json)
//                                            # + place images referenced in src/data/places.json
//
// Output: public/images/<key>-<width>.webp and src/data/image-credits.json
import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { fileInfo } from './commons-lib.mjs'

const ROOT = path.resolve(import.meta.dirname, '..')
const OUT = path.join(ROOT, 'public', 'images')
const CREDITS = path.join(ROOT, 'src', 'data', 'image-credits.json')
const WIDTHS = [480, 960, 1600]
const UA = { 'User-Agent': 'dalat-oi/1.0 (travel guide; image credits)' }
// Ported CC licences (e.g. "CC BY-SA 3.0 nl") grant the same rights as the unported ones.
const OK_LICENSE = /^(CC0|Public domain|CC BY(-SA)? [0-9.]+( [a-z]{2})?|CC BY(-SA)?)$/i

const manifest = JSON.parse(await fs.readFile(path.join(ROOT, 'scripts', 'images.manifest.json'), 'utf8'))
const jobs = Object.entries(manifest).map(([key, v]) => ({ key, ...v }))

// Place photos: src/data/places.json -> images[].commons (File: title)
try {
  const places = JSON.parse(await fs.readFile(path.join(ROOT, 'src', 'data', 'places.json'), 'utf8'))
  for (const p of places) {
    p.images?.forEach((img, i) => {
      if (img.commons) jobs.push({ key: `${p.id}-${i}`, file: img.commons, alt: img.alt })
    })
  }
} catch {
  /* places not built yet */
}

let credits = {}
try {
  credits = JSON.parse(await fs.readFile(CREDITS, 'utf8'))
} catch {
  /* first run */
}
await fs.mkdir(OUT, { recursive: true })

// Refresh editable metadata (alt, illustrative) without re-downloading.
for (const j of jobs) if (credits[j.key]?.file === j.file) Object.assign(credits[j.key], { alt: j.alt ?? credits[j.key].alt, illustrative: !!j.illustrative })
const todo = jobs.filter((j) => credits[j.key]?.file !== j.file)
console.log(`${jobs.length} images, ${todo.length} to fetch`)

const infos = new Map((await fileInfo(todo.map((j) => j.file), 1280)).map((i) => [i.title, i]))

for (const job of todo) {
  const info = infos.get(job.file) ?? infos.get(job.file.replace(/_/g, ' '))
  if (!info) {
    console.warn(`! not found: ${job.file}`)
    continue
  }
  if (!OK_LICENSE.test(info.license)) {
    console.warn(`! skipped (license "${info.license}"): ${job.file}`)
    continue
  }
  let buf
  for (let a = 0; a < 5; a++) {
    const res = await fetch(info.thumb, { headers: UA })
    if (res.ok) {
      buf = Buffer.from(await res.arrayBuffer())
      break
    }
    await new Promise((r) => setTimeout(r, 8000 * (a + 1)))
  }
  if (!buf) {
    console.warn(`! download failed: ${job.file}`)
    continue
  }
  const img = sharp(buf).rotate()
  const meta = await img.metadata()
  const widths = WIDTHS.filter((w) => w <= (meta.width ?? 0)).concat(
    (meta.width ?? 0) < WIDTHS[0] ? [meta.width] : [],
  )
  for (const w of widths) {
    await sharp(buf).rotate().resize({ width: w }).webp({ quality: 72 }).toFile(path.join(OUT, `${job.key}-${w}.webp`))
  }
  const tiny = await sharp(buf).rotate().resize({ width: 24 }).webp({ quality: 40 }).toBuffer()
  credits[job.key] = {
    file: job.file,
    alt: job.alt ?? '',
    illustrative: !!job.illustrative,
    credit: info.artist || 'Wikimedia Commons',
    license: info.license,
    sourceUrl: info.page,
    width: meta.width,
    height: meta.height,
    widths,
    blur: `data:image/webp;base64,${tiny.toString('base64')}`,
  }
  console.log(`✓ ${job.key} (${widths.join(',')})`)
  await new Promise((r) => setTimeout(r, 2500)) // be gentle with upload.wikimedia.org
  await fs.writeFile(CREDITS, JSON.stringify(credits, null, 1))
}
await fs.writeFile(CREDITS, JSON.stringify(credits, null, 1))
console.log('done')
