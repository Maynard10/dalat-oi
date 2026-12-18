# Research brief — Đà Lạt Ơi! place data

Goal: a verified dataset of REAL, currently operating places in Đà Lạt (Lâm Đồng, Vietnam)
for a public travel website. Accuracy beats quantity. Never invent anything.

## Hard rules
1. Every place must be confirmed real and (as far as public sources show) operating, by at least
   one public source you actually opened (official site/fanpage, TripAdvisor, Foody, Traveloka,
   Klook, Booking, Wikipedia, reputable VN travel blogs/news: vnexpress, tuoitre, thanhnien,
   dalat.gov.vn, lamdong tourism, mia.vn, vietnamtourism, etc.). List them in `sources`.
2. Coordinates MUST come from OpenStreetMap (Overpass / Nominatim), Wikidata/Wikipedia, or an
   official source — record which in `coordSource`. Never estimate. Must be inside
   lat 11.70–12.15, lng 108.25–108.70. If you cannot find coordinates, drop the place.
   - Overpass: POST https://overpass-api.de/api/interpreter with a User-Agent header,
     e.g. `[out:json];nwr["name"~"Bánh căn",i](11.85,108.35,12.05,108.55);out center;`
   - Nominatim: https://nominatim.openstreetmap.org/search?format=json&q=...  (max 1 req/s, set a User-Agent)
3. Address: real address from a source or OSM `addr:*` tags. If only street known, give street + "Đà Lạt".
4. Prices, opening hours: only when a source states them (prices in VND). Otherwise null.
   Do NOT fill in plausible guesses. Ratings: always null (we do not republish platform ratings).
5. Write descriptions in your OWN words in Vietnamese (no copying sentences). Neutral and useful,
   no hype like "viral", "hot nhất" unless a cited source says so.
6. Do not log in anywhere, do not bypass paywalls/login walls. If Google Maps/Threads/TikTok/
   Facebook are not readable, use the alternatives above.
7. Images: for each place, look on Wikimedia Commons for a photo of THAT exact place
   (API: https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srsearch=...&format=json
   then prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1600 to get license/author).
   Only CC0 / CC BY / CC BY-SA / Public domain. If none exists, leave `images: []` (do NOT use a
   photo of a different place). Record the 1600px thumb URL in `src`.

## Output
A single JSON array written to the file path you were given (UTF-8, pretty printed). Each item:

```json
{
  "name": "Hồ Xuân Hương",
  "nameEn": "Xuan Huong Lake",
  "category": "attraction",            // attraction | food | cafe | viewpoint | nightlife | stay
  "subcategories": ["lake", "free", "photo"],
  "shortDescription": "1 câu, ≤ 140 ký tự",
  "shortDescriptionEn": "1 sentence English",
  "description": "2–4 câu tiếng Việt tự viết",
  "address": "Trần Quốc Toản, Phường 1, Đà Lạt",
  "area": "center",                    // center | tuyen-lam | south | north | east | west
  "lat": 11.9419, "lng": 108.4419,
  "coordSource": "osm:way/123456",     // or "wikidata:Q..." / "official"
  "priceMin": null, "priceMax": null,  // VND per person, only if sourced
  "priceNote": null,                   // e.g. "Vé 50.000đ/người lớn (nguồn X)"
  "isFree": true,                      // true/false/null(unknown)
  "hours": { "open": "05:00", "close": "22:00" },   // or null; "text" alt below
  "hoursText": null,                   // free text if irregular, else null
  "highlights": ["…"],                 // 2–4 experiences
  "mustTry": ["…"],                    // dishes/drinks (food/cafe only), else []
  "bestTime": "Sáng sớm hoặc chiều muộn",
  "bestTimeTags": ["morning", "sunset"],  // sunrise|morning|noon|afternoon|sunset|evening|night
  "durationMin": 60,                   // suggested visit length in minutes (judgement ok)
  "pros": ["…"],
  "notes": ["…"],                      // practical cautions
  "suitableFor": ["couple", "family", "friends", "solo"],
  "tags": ["…"],
  "indoor": "outdoor",                 // indoor | outdoor | both
  "parking": null,                     // true only if a source mentions parking
  "view": true,                        // notable view
  "images": [ { "src": "https://upload.wikimedia.org/...", "alt": "…", "credit": "Author name",
               "license": "CC BY-SA 4.0", "sourceUrl": "https://commons.wikimedia.org/wiki/File:..." } ],
  "sources": [ { "title": "…", "url": "https://…" } ],
  "lastChecked": "2026-12-19"
}
```

Subcategory vocabulary (use these slugs when they apply, others allowed):
food: banh-can, banh-mi-xiu-mai, lau-ga-la-e, lau-bo, banh-trang-nuong, nem-nuong, bbq,
an-vat, an-sang, an-khuya, dia-phuong, che, sua-dau-nanh, bun-pho
cafe: pine-view, valley-view, cloud, vintage, korean, sunset, acoustic, quiet
attraction/viewpoint: lake, waterfall, pine-hill, flower-garden, checkin, heritage, free,
couple, family, camping, nature, pagoda-church, museum, market, cloud-hunting, tea-hill
nightlife: night-market, street-food, bar, live-music, walking-street
stay: hotel, homestay, resort, villa
