import L from 'leaflet'

// leaflet.markercluster is a UMD plugin that extends the global `L`.
// Expose Leaflet globally first, then load the plugin, so the bundled ESM build works.
;(globalThis as unknown as { L: typeof L }).L = L
await import('leaflet.markercluster')

export default L
