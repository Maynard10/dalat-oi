import { Component, type ErrorInfo, type ReactNode } from 'react'
import { MapFallback } from './MapFallback'
import PlaceMap, { type PlaceMapProps } from './PlaceMap'

/**
 * The map is an enhancement: if Leaflet or its chunk fails, only the map area shows a notice and the
 * place list, filters and planner around it keep working.
 */
class MapBoundary extends Component<{ children: ReactNode; fallback: (retry: () => void) => ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn('Map failed to render', error, info.componentStack)
  }
  render() {
    return this.state.failed ? this.props.fallback(() => this.setState({ failed: false })) : this.props.children
  }
}

export default function SafePlaceMap(props: PlaceMapProps) {
  return (
    <MapBoundary fallback={(retry) => <MapFallback retry={retry} className={props.className} />}>
      <PlaceMap {...props} />
    </MapBoundary>
  )
}
