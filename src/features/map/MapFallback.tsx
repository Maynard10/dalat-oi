import { MapPinOff, RotateCcw } from 'lucide-react'
import { useT } from '../../i18n/useT'

/** Shown in place of the map when it cannot load; the page around it keeps working. */
export function MapFallback({ retry, className }: { retry: () => void; className?: string }) {
  const t = useT()
  return (
    <div role="status" className={`flex h-full min-h-56 flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-surface p-6 text-center ${className ?? ''}`}>
      <MapPinOff className="h-6 w-6 text-muted" aria-hidden="true" />
      <p className="max-w-xs text-sm text-muted">
        {t.pick('Bản đồ chưa tải được. Danh sách địa điểm vẫn dùng bình thường.', 'The map could not load. The place list still works.')}
      </p>
      <button type="button" className="btn btn-ghost" onClick={retry}>
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        {t.pick('Thử lại', 'Try again')}
      </button>
    </div>
  )
}
