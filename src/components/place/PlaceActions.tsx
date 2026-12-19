import { CalendarPlus, Link2, Navigation, Share2 } from 'lucide-react'
import { useT } from '../../i18n/useT'
import { useTrip } from '../../stores/trip'
import type { Place } from '../../types/place'
import { directionsUrl } from '../../utils/maps'
import { toast } from '../ui/toast'
import { track } from '../../services/analytics'
import { FavoriteButton } from './FavoriteButton'

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Fallback for older browsers / insecure contexts
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

export function PlaceActions({ place }: { place: Place }) {
  const t = useT()
  const addPlace = useTrip((s) => s.addPlace)
  const hasTrip = useTrip((s) => !!s.trip)
  const url = typeof window !== 'undefined' ? window.location.href.split('#')[0] : ''

  const onShare = async () => {
    const data = { title: `${place.name} | Đà Lạt Ơi!`, text: place.shortDescription, url }
    if (navigator.share) {
      try {
        await navigator.share(data)
        track('share', { what: 'place', method: 'native' })
        return
      } catch (e) {
        if ((e as Error).name === 'AbortError') return
      }
    }
    if (await copyText(url)) {
      track('share', { what: 'place', method: 'copy' })
      toast(t('common.copied'))
    }
  }
  const onCopy = async () => {
    if (await copyText(url)) toast(t('common.copied'))
  }
  const onAdd = () => {
    const r = addPlace(place.id)
    if (r !== 'exists') track('add_to_trip', { placeId: place.id })
    if (r === 'added') toast(t.pick(`Đã thêm vào ngày cuối của lịch trình`, 'Added to the last day of your plan'))
    else if (r === 'pinned')
      toast(t.pick('Đã ghim, địa điểm sẽ được ưu tiên khi bạn tạo lịch trình', 'Pinned: it will be included when you build a plan'))
    else toast(t.pick('Địa điểm này đã có trong lịch trình', 'Already in your plan'))
  }

  return (
    <div className="flex flex-wrap gap-2">
      <a href={directionsUrl(place)} target="_blank" rel="noopener noreferrer" className="btn btn-primary" onClick={() => track('directions', { placeId: place.id })}>
        <Navigation className="h-4 w-4" aria-hidden="true" />
        {t.pick('Chỉ đường bằng Google Maps', 'Directions in Google Maps')}
      </a>
      <FavoriteButton placeId={place.id} placeName={place.name} variant="labelled" />
      <button type="button" className="btn btn-ghost" onClick={onAdd}>
        <CalendarPlus className="h-4 w-4" aria-hidden="true" />
        {hasTrip ? t('common.addToTrip') : t.pick('Ghim cho lịch trình', 'Pin for my plan')}
      </button>
      <button type="button" className="btn btn-ghost" onClick={onShare}>
        <Share2 className="h-4 w-4" aria-hidden="true" />
        {t('common.share')}
      </button>
      <button type="button" className="btn btn-ghost" onClick={onCopy}>
        <Link2 className="h-4 w-4" aria-hidden="true" />
        {t('common.copyLink')}
      </button>
    </div>
  )
}
