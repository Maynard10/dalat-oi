import { MapPinOff } from 'lucide-react'
import { Component, type ReactNode } from 'react'

/** Keeps the rest of a page usable if the map (tiles, plugin, WebGL…) fails. */
export class MapBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (!this.state.failed) return this.props.children
    const en = document.documentElement.lang === 'en'
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-surface p-6 text-center text-muted">
        <MapPinOff className="h-6 w-6" aria-hidden="true" />
        <p>{en ? 'The map could not load. The list still works.' : 'Chưa tải được bản đồ. Danh sách vẫn dùng bình thường.'}</p>
      </div>
    )
  }
}
