import L from 'leaflet'
import { MarkerClusterGroup } from 'leaflet.markercluster'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { useNavigate } from 'react-router'
import { imageUrl } from '../../components/media/Picture'
import { CATEGORY_BY_ID } from '../../data/categories'
import { IMAGE_CREDITS, illustrationFor } from '../../data/places'
import { usePrefs, systemTheme } from '../../stores/prefs'
import type { Place } from '../../types/place'
import { priceLabel } from '../../utils/format'
import { DALAT_CENTER, type LatLng } from '../../utils/geo'
import { directionsUrl } from '../../utils/maps'

const TILES = {
  light: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
  dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
}
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>'

const iconCache = new Map<string, string>()
function categoryIcon(p: Place): L.DivIcon {
  const meta = CATEGORY_BY_ID[p.category]
  let svg = iconCache.get(p.category)
  if (!svg) {
    const Icon = meta.icon
    svg = renderToStaticMarkup(<Icon size={16} strokeWidth={2} aria-hidden="true" />)
    iconCache.set(p.category, svg)
  }
  return L.divIcon({
    className: 'pin-wrap',
    html: `<div class="pin" style="background:${meta.color}">${svg}</div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -32],
  })
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

function popupHtml(p: Place, lang: 'vi' | 'en') {
  const key = p.images[0]?.src ?? illustrationFor(p)
  const c = key ? IMAGE_CREDITS[key] : null
  const img = c ? `<img src="${imageUrl(key!, c.widths[0])}" alt="" style="width:100%;height:120px;object-fit:cover;display:block" loading="lazy"/>` : ''
  const meta = CATEGORY_BY_ID[p.category]
  const price = priceLabel(p, lang === 'en' ? 'Free' : 'Miễn phí')
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  return `${img}<div style="padding:12px 14px 14px">
    <div style="font-size:12px;color:var(--muted)">${esc(lang === 'en' ? meta.en : meta.vi)}</div>
    <div style="font-family:var(--font-display);font-size:18px;line-height:1.2;margin-top:2px">${esc(p.name)}</div>
    ${price ? `<div style="font-size:13px;margin-top:4px">${esc(price)}</div>` : ''}
    <div style="display:flex;gap:8px;margin-top:10px">
      <a href="${base}/dia-diem/${p.slug}" data-nav="/dia-diem/${p.slug}" style="flex:1;text-align:center;padding:8px 10px;border-radius:999px;background:var(--brand);color:var(--on-brand);font-size:13px;font-weight:500;text-decoration:none">${lang === 'en' ? 'Details' : 'Chi tiết'}</a>
      <a href="${directionsUrl(p)}" target="_blank" rel="noopener noreferrer" style="flex:1;text-align:center;padding:8px 10px;border-radius:999px;box-shadow:inset 0 0 0 1px var(--line);color:var(--ink);font-size:13px;text-decoration:none">${lang === 'en' ? 'Directions' : 'Chỉ đường'}</a>
    </div></div>`
}

export interface PlaceMapProps {
  places: Place[]
  hoveredId?: string | null
  selectedId?: string | null
  onSelect?: (id: string) => void
  user?: LatLng | null
  radiusKm?: number | null
  /** Draw a numbered route through the places in order (itinerary). */
  route?: boolean
  cluster?: boolean
  className?: string
  /** Disable scroll-wheel zoom (embedded previews). */
  quiet?: boolean
}

export default function PlaceMap({
  places,
  hoveredId,
  selectedId,
  onSelect,
  user,
  radiusKm,
  route,
  cluster = true,
  className = '',
  quiet,
}: PlaceMapProps) {
  const el = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const layer = useRef<L.LayerGroup | null>(null)
  const markers = useRef(new Map<string, L.Marker>())
  const extra = useRef<L.LayerGroup | null>(null)
  const tiles = useRef<L.TileLayer | null>(null)
  const navigate = useNavigate()
  const lang = usePrefs((s) => s.lang)
  const theme = usePrefs((s) => s.theme) ?? systemTheme()
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Create the map once.
  useEffect(() => {
    if (!el.current || map.current) return
    const m = L.map(el.current, {
      center: [DALAT_CENTER.lat, DALAT_CENTER.lng],
      zoom: 13,
      zoomControl: true,
      scrollWheelZoom: !quiet,
      attributionControl: true,
      keyboard: true,
    })
    m.attributionControl.setPrefix(false)
    map.current = m
    extra.current = L.layerGroup().addTo(m)
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[data-nav]') as HTMLAnchorElement | null
      if (a) {
        e.preventDefault()
        navigate(a.dataset.nav!)
      }
    }
    el.current.addEventListener('click', onClick)
    const node = el.current
    return () => {
      node.removeEventListener('click', onClick)
      m.remove()
      map.current = null
    }
  }, [navigate, quiet])

  // Tiles follow the theme.
  useEffect(() => {
    const m = map.current
    if (!m) return
    tiles.current?.remove()
    tiles.current = L.tileLayer(TILES[theme], { attribution: ATTRIBUTION, maxZoom: 19, subdomains: 'abcd' }).addTo(m)
  }, [theme])

  // Markers.
  useEffect(() => {
    const m = map.current
    if (!m) return
    layer.current?.remove()
    markers.current.clear()
    const group: L.LayerGroup = cluster && !route
      ? new MarkerClusterGroup({
          showCoverageOnHover: false,
          maxClusterRadius: 48,
          spiderfyOnMaxZoom: true,
          iconCreateFunction: (c) => {
            const n = c.getChildCount()
            const size = n < 10 ? 38 : n < 30 ? 46 : 54
            return L.divIcon({ html: `<div class="cluster" style="width:${size}px;height:${size}px">${n}</div>`, className: '', iconSize: [size, size] })
          },
        }) as unknown as L.LayerGroup
      : L.layerGroup()
    places.forEach((p, i) => {
      const icon = route
        ? L.divIcon({
            className: 'pin-wrap',
            html: `<div class="pin" style="background:${CATEGORY_BY_ID[p.category].color}"><span style="transform:rotate(45deg);color:#fff;font-weight:600;font-size:13px">${i + 1}</span></div>`,
            iconSize: [34, 34],
            iconAnchor: [17, 34],
            popupAnchor: [0, -32],
          })
        : categoryIcon(p)
      const mk = L.marker([p.lat, p.lng], { icon, title: p.name, alt: p.name, keyboard: true, riseOnHover: true })
      mk.bindPopup(() => popupHtml(p, lang), { maxWidth: 260, minWidth: 240, autoPanPadding: [24, 80] })
      mk.on('click', () => onSelect?.(p.id))
      mk.on('keypress', (e) => {
        if ((e.originalEvent as KeyboardEvent).key === 'Enter') mk.openPopup()
      })
      group.addLayer(mk)
      markers.current.set(p.id, mk)
    })
    group.addTo(m)
    layer.current = group
    if (route && places.length > 1) {
      L.polyline(
        places.map((p) => [p.lat, p.lng] as [number, number]),
        { color: '#c97956', weight: 3, opacity: 0.85, dashArray: '6 8' },
      ).addTo(group)
    }
    if (places.length) {
      const b = L.latLngBounds(places.map((p) => [p.lat, p.lng] as [number, number]))
      if (user) b.extend([user.lat, user.lng])
      m.fitBounds(b.pad(0.12), { maxZoom: 15, animate: false })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [places, route, cluster, lang])

  // User position + radius.
  useEffect(() => {
    const g = extra.current
    if (!g) return
    g.clearLayers()
    if (!user) return
    L.circleMarker([user.lat, user.lng], { radius: 8, color: '#fff', weight: 3, fillColor: '#2563eb', fillOpacity: 1 })
      .bindTooltip(lang === 'en' ? 'You are here' : 'Bạn đang ở đây')
      .addTo(g)
    if (radiusKm) {
      const c = L.circle([user.lat, user.lng], { radius: radiusKm * 1000, color: '#285943', weight: 1.5, fillColor: '#a8bba2', fillOpacity: 0.12 }).addTo(g)
      map.current?.fitBounds(c.getBounds(), { animate: !reduce })
    }
  }, [user, radiusKm, lang, reduce])

  // Hover highlight from the list.
  useEffect(() => {
    markers.current.forEach((mk, id) => {
      const node = mk.getElement()
      node?.classList.toggle('is-hot', id === hoveredId)
      if (id === hoveredId) mk.setZIndexOffset(1000)
      else mk.setZIndexOffset(0)
    })
  }, [hoveredId])

  // Selection from the list opens the popup.
  useEffect(() => {
    const m = map.current
    if (!m || !selectedId) return
    const mk = markers.current.get(selectedId)
    if (!mk) return
    const grp = layer.current as unknown as MarkerClusterGroup
    const open = () => {
      m.setView(mk.getLatLng(), Math.max(m.getZoom(), 15), { animate: !reduce })
      mk.openPopup()
    }
    if (grp && 'zoomToShowLayer' in grp) grp.zoomToShowLayer(mk, open)
    else open()
  }, [selectedId, reduce])

  return <div ref={el} className={`h-full w-full ${className}`} role="region" aria-label={lang === 'en' ? 'Map of Đà Lạt' : 'Bản đồ Đà Lạt'} />
}
