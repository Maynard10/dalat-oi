import { useCallback } from 'react'
import { usePrefs, type Lang } from '../stores/prefs'
import { DICTS, type DictKey } from './dict'

export function useLang(): Lang {
  return usePrefs((s) => s.lang)
}

/** Translate a dictionary key, or pick between inline vi/en strings: t('nav.home') / t.pick('Xin chào', 'Hello'). */
export function useT() {
  const lang = useLang()
  const t = useCallback((key: DictKey) => DICTS[lang][key] ?? DICTS.vi[key], [lang])
  const pick = useCallback((viText: string, enText?: string) => (lang === 'en' && enText ? enText : viText), [lang])
  return Object.assign(t, { pick, lang })
}
