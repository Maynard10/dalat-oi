import { create } from 'zustand'
import type { LatLng } from '../utils/geo'

type Status = 'idle' | 'locating' | 'ok' | 'denied' | 'error' | 'unsupported'

interface LocationState {
  /** Kept in memory only: never persisted, never sent anywhere. */
  position: LatLng | null
  status: Status
  locate: () => Promise<LatLng | null>
  clear: () => void
}

export const useLocation = create<LocationState>()((set) => ({
  position: null,
  status: 'idle',
  clear: () => set({ position: null, status: 'idle' }),
  locate: () =>
    new Promise((resolve) => {
      if (!('geolocation' in navigator)) {
        set({ status: 'unsupported' })
        return resolve(null)
      }
      set({ status: 'locating' })
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const position = { lat: pos.coords.latitude, lng: pos.coords.longitude }
          set({ position, status: 'ok' })
          resolve(position)
        },
        (err) => {
          set({ status: err.code === err.PERMISSION_DENIED ? 'denied' : 'error' })
          resolve(null)
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
      )
    }),
}))
