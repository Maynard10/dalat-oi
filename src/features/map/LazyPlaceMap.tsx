import { lazy } from 'react'
import { MapFallback } from './MapFallback'
import type { PlaceMapProps } from './PlaceMap'

/**
 * Lazy map (Leaflet is large). If its chunk cannot be downloaded (offline, or an old tab after a deploy)
 * only the map area shows a notice; reloading fetches the current version.
 */
const LazyPlaceMap = lazy(() =>
  import('./SafePlaceMap').catch(() => ({
    default: (p: PlaceMapProps) => <MapFallback retry={() => window.location.reload()} className={p.className} />,
  })),
)
export default LazyPlaceMap
