// Small helper for exploring Wikimedia Commons from the CLI.
// Usage:
//   node scripts/commons.mjs subcats "Category:Đà Lạt"
//   node scripts/commons.mjs files "Category:Xuan Huong Lake" [limit]
//   node scripts/commons.mjs info "File:Foo.jpg" ["File:Bar.jpg" ...]
const API = 'https://commons.wikimedia.org/w/api.php';
const UA = { 'User-Agent': 'dalat-oi/1.0 (travel guide; image credits)' };

export async function q(params) {
  const url = `${API}?${new URLSearchParams({ format: 'json', ...params })}`;
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await fetch(url, { headers: UA });
    if (res.ok) return res.json();
    if (res.status !== 429 && res.status < 500) throw new Error(`${res.status} ${url}`);
    const wait = Number(res.headers.get('retry-after')) * 1000 || 4000 * 2 ** attempt;
    await new Promise((r) => setTimeout(r, wait));
  }
  throw new Error(`rate limited: ${url}`);
}

const strip = (s = '') => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

export async function fileInfo(titles, width = 1920) {
  const out = [];
  for (let i = 0; i < titles.length; i += 40) {
    const data = await q({
      action: 'query',
      prop: 'imageinfo',
      iiprop: 'url|extmetadata|size|mime',
      iiurlwidth: String(width),
      titles: titles.slice(i, i + 40).join('|'),
    });
    for (const p of Object.values(data.query?.pages ?? {})) {
      const ii = p.imageinfo?.[0];
      if (!ii) continue;
      const m = ii.extmetadata ?? {};
      out.push({
        title: p.title,
        width: ii.width,
        height: ii.height,
        mime: ii.mime,
        thumb: ii.thumburl,
        page: ii.descriptionurl,
        license: strip(m.LicenseShortName?.value),
        artist: strip(m.Artist?.value),
        desc: strip(m.ImageDescription?.value).slice(0, 160),
      });
    }
  }
  return out;
}

