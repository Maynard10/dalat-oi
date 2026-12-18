import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Lang = 'vi' | 'en'
export type Theme = 'light' | 'dark'

interface PrefsState {
  lang: Lang
  theme: Theme | null // null = follow system
  setLang: (l: Lang) => void
  setTheme: (t: Theme) => void
}

export const usePrefs = create<PrefsState>()(
  persist(
    (set) => ({
      lang: 'vi',
      theme: null,
      setLang: (lang) => set({ lang }),
      setTheme: (theme) => set({ theme }),
    }),
    { name: 'dalatoi:prefs' },
  ),
)

export function systemTheme(): Theme {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}
