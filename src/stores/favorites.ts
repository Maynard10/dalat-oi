import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Collection {
  id: string
  name: string
  nameEn?: string
  placeIds: string[]
  builtIn?: boolean
}

const DEFAULTS: Collection[] = [
  { id: 'want', name: 'Muốn đi', nameEn: 'Want to go', placeIds: [], builtIn: true },
  { id: 'been', name: 'Đã đi', nameEn: 'Been there', placeIds: [], builtIn: true },
  { id: 'food', name: 'Quán ăn yêu thích', nameEn: 'Favourite eats', placeIds: [], builtIn: true },
  { id: 'next-trip', name: 'Chuyến đi sắp tới', nameEn: 'Next trip', placeIds: [], builtIn: true },
]

interface FavState {
  collections: Collection[]
  /** Heart button: saved anywhere? */
  isSaved: (placeId: string) => boolean
  /** Heart button toggle: adds to "Muốn đi" or removes from every collection. */
  toggle: (placeId: string) => boolean
  toggleIn: (collectionId: string, placeId: string) => void
  createCollection: (name: string) => string
  renameCollection: (id: string, name: string) => void
  deleteCollection: (id: string) => void
}

export const useFavorites = create<FavState>()(
  persist(
    (set, get) => ({
      collections: DEFAULTS,
      isSaved: (pid) => get().collections.some((c) => c.placeIds.includes(pid)),
      toggle: (pid) => {
        const saved = get().isSaved(pid)
        set({
          collections: get().collections.map((c) =>
            saved
              ? { ...c, placeIds: c.placeIds.filter((x) => x !== pid) }
              : c.id === 'want'
                ? { ...c, placeIds: [pid, ...c.placeIds] }
                : c,
          ),
        })
        return !saved
      },
      toggleIn: (cid, pid) =>
        set({
          collections: get().collections.map((c) =>
            c.id !== cid
              ? c
              : c.placeIds.includes(pid)
                ? { ...c, placeIds: c.placeIds.filter((x) => x !== pid) }
                : { ...c, placeIds: [pid, ...c.placeIds] },
          ),
        }),
      createCollection: (name) => {
        const id = `c-${Date.now().toString(36)}`
        set({ collections: [...get().collections, { id, name: name.trim(), placeIds: [] }] })
        return id
      },
      renameCollection: (id, name) =>
        set({ collections: get().collections.map((c) => (c.id === id ? { ...c, name: name.trim() } : c)) }),
      deleteCollection: (id) => set({ collections: get().collections.filter((c) => c.id !== id || c.builtIn) }),
    }),
    { name: 'dalatoi:favorites', version: 1 },
  ),
)
