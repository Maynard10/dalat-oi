import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { getPlaceById } from '../data/places'
import { newUid, retimeDay } from '../features/planner/plan'
import type { StopKind, Trip } from '../features/planner/types'
import { typicalCost } from '../utils/format'

const KIND_BY_CATEGORY: Record<string, StopKind> = {
  food: 'lunch',
  cafe: 'coffee',
  nightlife: 'night',
  viewpoint: 'clouds',
  attraction: 'sight',
  stay: 'custom',
}

interface TripState {
  trip: Trip | null
  /** Places the user wants included before a plan exists. */
  pinned: string[]
  setTrip: (t: Trip | null) => void
  togglePin: (placeId: string) => void
  /** Adds to an existing plan (given day) or pins for the next generated plan. */
  addPlace: (placeId: string, dayIdx?: number) => 'added' | 'pinned' | 'exists'
  removeStop: (dayIdx: number, uid: string) => void
  moveStop: (dayIdx: number, from: number, to: number) => void
  moveToDay: (fromDay: number, uid: string, toDay: number) => void
  replaceStop: (dayIdx: number, uid: string, placeId: string) => void
  rename: (title: string) => void
}

export const useTrip = create<TripState>()(
  persist(
    (set, get) => {
      const retimeAll = (trip: Trip): Trip => ({
        ...trip,
        days: trip.days.map((d) => retimeDay(d, getPlaceById, trip.options)),
      })
      return {
        trip: null,
        pinned: [],
        setTrip: (trip) => set({ trip }),
        togglePin: (id) =>
          set({ pinned: get().pinned.includes(id) ? get().pinned.filter((x) => x !== id) : [...get().pinned, id] }),
        addPlace: (placeId, dayIdx) => {
          const { trip, pinned } = get()
          if (!trip) {
            if (pinned.includes(placeId)) return 'exists'
            set({ pinned: [...pinned, placeId] })
            return 'pinned'
          }
          if (trip.days.some((d) => d.stops.some((s) => s.placeId === placeId))) return 'exists'
          const p = getPlaceById(placeId)
          if (!p) return 'exists'
          const di = Math.min(dayIdx ?? trip.days.length - 1, trip.days.length - 1)
          const c = typicalCost(p)
          const stop = {
            uid: newUid(),
            placeId,
            kind: KIND_BY_CATEGORY[p.category] ?? 'custom',
            start: 0,
            duration: Math.min(Math.max(p.durationMin || 60, 30), 180),
            travelMin: null,
            cost: c ?? 50_000,
            costKnown: c != null,
          }
          const days = trip.days.map((d, i) => (i === di ? { stops: [...d.stops, stop] } : d))
          set({ trip: retimeAll({ ...trip, days }) })
          return 'added'
        },
        removeStop: (di, uid) => {
          const trip = get().trip
          if (!trip) return
          const days = trip.days.map((d, i) => (i === di ? { stops: d.stops.filter((s) => s.uid !== uid) } : d))
          set({ trip: retimeAll({ ...trip, days }) })
        },
        moveStop: (di, from, to) => {
          const trip = get().trip
          if (!trip || from === to) return
          const days = trip.days.map((d, i) => {
            if (i !== di) return d
            const stops = [...d.stops]
            const firstStart = stops[0]?.start
            const [s] = stops.splice(from, 1)
            stops.splice(to, 0, s)
            if (firstStart != null && stops[0]) stops[0] = { ...stops[0], start: firstStart }
            return { stops }
          })
          set({ trip: retimeAll({ ...trip, days }) })
        },
        moveToDay: (fromDay, uid, toDay) => {
          const trip = get().trip
          if (!trip || fromDay === toDay) return
          const stop = trip.days[fromDay].stops.find((s) => s.uid === uid)
          if (!stop) return
          const days = trip.days.map((d, i) =>
            i === fromDay ? { stops: d.stops.filter((s) => s.uid !== uid) } : i === toDay ? { stops: [...d.stops, stop] } : d,
          )
          set({ trip: retimeAll({ ...trip, days }) })
        },
        replaceStop: (di, uid, placeId) => {
          const trip = get().trip
          const p = getPlaceById(placeId)
          if (!trip || !p) return
          const c = typicalCost(p)
          const days = trip.days.map((d, i) =>
            i !== di
              ? d
              : {
                  stops: d.stops.map((s) =>
                    s.uid === uid ? { ...s, placeId, cost: c ?? s.cost, costKnown: c != null } : s,
                  ),
                },
          )
          set({ trip: retimeAll({ ...trip, days }) })
        },
        rename: (title) => {
          const trip = get().trip
          if (trip) set({ trip: { ...trip, title } })
        },
      }
    },
    { name: 'dalatoi:trip', version: 1 },
  ),
)
