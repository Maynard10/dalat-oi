import { ArrowRight, Search, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useId, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { PlaceCover } from '../../components/media/PlaceCover'
import { placePath } from '../../components/place/PlaceCard'
import { CATEGORY_BY_ID } from '../../data/categories'
import { useT } from '../../i18n/useT'
import type { Place } from '../../types/place'
import { searchDetailed } from './search'

interface Props {
  value?: string
  onChange?: (v: string) => void
  /** Called on Enter without a highlighted suggestion. Defaults to opening Explore. */
  onSubmit?: (q: string) => void
  /** Called when a suggestion is chosen. Defaults to opening the place page. */
  onPick?: (p: Place) => void
  placeholder?: string
  size?: 'hero' | 'md'
  autoFocus?: boolean
  className?: string
}

export function SearchBox({ value, onChange, onSubmit, onPick, placeholder, size = 'md', autoFocus, className = '' }: Props) {
  const t = useT()
  const navigate = useNavigate()
  const [inner, setInner] = useState('')
  const q = value ?? inner
  const setQ = (v: string) => (onChange ? onChange(v) : setInner(v))
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const found = useMemo(() => (q.trim().length >= 1 ? searchDetailed(q, 6) : { exact: [], related: [] }), [q])
  // Exact matches only; close spellings appear (labelled) when nothing matches exactly.
  const approximate = found.exact.length === 0 && found.related.length > 0
  const results = approximate ? found.related : found.exact

  const pick = (p: Place) => {
    setOpen(false)
    if (onPick) onPick(p)
    else navigate(placePath(p))
  }
  const submit = () => {
    setOpen(false)
    if (onSubmit) onSubmit(q)
    else navigate(`/kham-pha?q=${encodeURIComponent(q.trim())}`)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
      setActive((a) => Math.min(a + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, -1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (active >= 0 && results[active]) pick(results[active])
      else submit()
    } else if (e.key === 'Escape') {
      setOpen(false)
      setActive(-1)
    }
  }

  const hero = size === 'hero'
  const showList = open && q.trim().length > 0

  return (
    <div className={`relative ${className}`}>
      <div
        className={`flex items-center gap-3 rounded-full bg-raised text-ink shadow-[0_0_0_1px_var(--line)] transition-shadow focus-within:shadow-[0_0_0_2px_var(--focus)] ${
          hero ? 'h-16 pl-5 pr-2 sm:pl-6 shadow-[0_18px_50px_-20px_rgb(0_0_0/0.45)] md:h-[4.25rem]' : 'h-12 pl-4 pr-1.5'
        }`}
      >
        <Search className={hero ? 'h-5 w-5 shrink-0 text-muted' : 'h-[1.125rem] w-[1.125rem] shrink-0 text-muted'} aria-hidden="true" />
        <label htmlFor={`${id}-input`} className="sr-only">
          {t('search.label')}
        </label>
        <input
          ref={inputRef}
          id={`${id}-input`}
          type="search"
          role="combobox"
          aria-expanded={showList}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${id}-opt-${active}` : undefined}
          autoComplete="off"
          enterKeyHint="search"
          autoFocus={autoFocus}
          value={q}
          placeholder={placeholder ?? t('hero.search')}
          onChange={(e) => {
            setQ(e.target.value)
            setOpen(true)
            setActive(-1)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={onKeyDown}
          className={`min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden ${hero ? 'text-base sm:text-lg' : 'text-base'}`}
        />
        {q && (
          <button
            type="button"
            onClick={() => {
              setQ('')
              inputRef.current?.focus()
            }}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-surface"
            aria-label={t.pick('Xóa từ khóa', 'Clear search')}
          >
            <X className="h-4 w-4" />
          </button>
        )}
        {hero && (
          <button type="button" onClick={submit} className="btn btn-primary h-12 w-12 shrink-0 px-0 sm:w-auto sm:px-6 md:h-[3.25rem]" aria-label={t.pick('Tìm', 'Search')}>
            <ArrowRight className="h-5 w-5 sm:hidden" aria-hidden="true" />
            <span className="hidden sm:inline">{t.pick('Tìm', 'Search')}</span>
          </button>
        )}
      </div>
      <AnimatePresence>
        {showList && (
          <motion.ul
            id={`${id}-list`}
            role="listbox"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
            transition={{ duration: 0.2 }}
            className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl bg-raised p-1.5 text-left text-ink shadow-[0_24px_60px_-20px_rgb(0_0_0/0.4),0_0_0_1px_var(--line)]"
            aria-label={approximate ? t.pick('Gợi ý gần đúng', 'Close matches') : t.pick('Kết quả', 'Results')}
          >
            {approximate && (
              <li role="presentation" className="px-3 pb-1 pt-2 text-xs font-medium text-muted">
                {t.pick('Không có kết quả khớp chính xác, gợi ý gần đúng:', 'No exact match, close matches:')}
              </li>
            )}
            {results.length === 0 && <li className="px-4 py-3 text-sm text-muted">{t('search.noResults')}</li>}
            {results.map((p, i) => {
              const cat = CATEGORY_BY_ID[p.category]
              return (
                <li
                  key={p.id}
                  id={`${id}-opt-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    pick(p)
                  }}
                  onMouseEnter={() => setActive(i)}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 ${i === active ? 'bg-surface' : ''}`}
                >
                  <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg">
                    <PlaceCover place={p} sizes="44px" size="sm" className="h-full w-full" showIllustrativeTag={false} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{p.name}</p>
                    <p className="truncate text-sm text-muted">
                      {t.lang === 'en' ? cat.en : cat.vi}, {p.address}
                    </p>
                  </div>
                </li>
              )
            })}
            {results.length > 0 && (
              <li
                role="option"
                aria-selected={false}
                onMouseDown={(e) => {
                  e.preventDefault()
                  submit()
                }}
                className="cursor-pointer rounded-xl px-3 py-2.5 text-sm font-medium text-pine hover:bg-surface dark:text-sage"
              >
                {t('search.seeAll')} “{q.trim()}”
              </li>
            )}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
