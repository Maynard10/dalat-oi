#!/usr/bin/env node
/** Writes IMAGE_CREDITS.md from src/data/image-credits.json. */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const credits = JSON.parse(readFileSync(join(root, 'src/data/image-credits.json'), 'utf8'))
const rows = Object.entries(credits)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([k, c]) => `| \`${k}\` | ${c.alt.replace(/\|/g, '/')}${c.illustrative ? ' _(minh họa)_' : ''} | ${c.credit.replace(/\|/g, '/')} | ${c.license} | [Commons](${c.sourceUrl}) |`)
writeFileSync(
  join(root, 'IMAGE_CREDITS.md'),
  `# Nguồn và giấy phép hình ảnh

Tất cả ${rows.length} ảnh lấy từ [Wikimedia Commons](https://commons.wikimedia.org/) với giấy phép CC0, phạm vi công cộng, CC BY hoặc CC BY-SA.
Ảnh được thu nhỏ và chuyển sang WebP (480/960/1600 px) bởi \`scripts/fetch-images.mjs\`; nội dung ảnh không bị chỉnh sửa.
Ảnh ghi _(minh họa)_ chỉ thể hiện món ăn hoặc không khí chung, không phải ảnh chụp tại một địa điểm cụ thể.
Ảnh CC BY-SA được chia sẻ lại theo cùng giấy phép.

| Khóa | Nội dung | Tác giả | Giấy phép | Nguồn |
| --- | --- | --- | --- | --- |
${rows.join('\n')}
`,
)
console.log(`IMAGE_CREDITS.md: ${rows.length} images`)
