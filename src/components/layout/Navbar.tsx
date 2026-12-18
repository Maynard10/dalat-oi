import { Languages, Menu, Moon, Sun, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { useT } from '../../i18n/useT'
import type { DictKey } from '../../i18n/dict'
import { systemTheme, usePrefs } from '../../stores/prefs'
import { Logo } from './Logo'

export const NAV_ITEMS: { to: string; key: DictKey; end?: boolean }[] = [
  { to: '/', key: 'nav.home', end: true },
  { to: '/kham-pha', key: 'nav.explore', end: true },
  { to: '/kham-pha?danh-muc=food', key: 'nav.food' },
  { to: '/kham-pha?danh-muc=cafe', key: 'nav.cafe' },
  { to: '/kham-pha?danh-muc=stay', key: 'nav.stay' },
  { to: '/ban-do', key: 'nav.map' },
  { to: '/lich-trinh', key: 'nav.planner' },
  { to: '/yeu-thich', key: 'nav.favorites' },
]

export function ThemeToggle({ className = '' }: { className?: string }) {
  const t = useT()
  const theme = usePrefs((s) => s.theme) ?? systemTheme()
  const setTheme = usePrefs((s) => s.setTheme)
  const dark = theme === 'dark'
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-white/10 ${className}`}
      aria-label={dark ? t('theme.toLight') : t('theme.toDark')}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={dark ? 'moon' : 'sun'}
          initial={{ rotate: -60, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          exit={{ rotate: 60, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="inline-flex"
        >
          {dark ? <Moon className="h-5 w-5" strokeWidth={1.75} /> : <Sun className="h-5 w-5" strokeWidth={1.75} />}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}

export function LangToggle({ className = '' }: { className?: string }) {
  const t = useT()
  const lang = usePrefs((s) => s.lang)
  const setLang = usePrefs((s) => s.setLang)
  return (
    <button
      type="button"
      onClick={() => setLang(lang === 'vi' ? 'en' : 'vi')}
      className={`inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium transition-colors hover:bg-white/10 ${className}`}
      aria-label={t('lang.switchLabel')}
    >
      <Languages className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
      {lang === 'vi' ? 'EN' : 'VI'}
    </button>
  )
}

function isActive(to: string, pathname: string, search: string, end?: boolean) {
  const [path, query] = to.split('?')
  if (query) return pathname === path && search.includes(query)
  if (end) return pathname === path && (path !== '/kham-pha' || !search.includes('danh-muc='))
  return pathname.startsWith(path)
}

export function Navbar() {
  const t = useT()
  const { pathname, search } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const overHero = pathname === '/' && !scrolled

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => setOpen(false), [pathname, search])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[1000] transition-[background-color,color,box-shadow] duration-500 ease-[var(--ease-out-soft)] ${
        overHero ? 'bg-transparent text-cream' : 'bg-bg/92 text-ink shadow-[0_1px_0_var(--line)] backdrop-blur-md'
      }`}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-full focus:bg-forest focus:px-4 focus:py-2 focus:text-cream">
        {t('nav.skip')}
      </a>
      <nav className="container-page flex h-16 items-center gap-4 md:h-[4.5rem]" aria-label={t.pick('Điều hướng chính', 'Main navigation')}>
        <Link to="/" className="shrink-0 rounded-md" aria-label={t.pick('Đà Lạt Ơi! – trang chủ', 'Đà Lạt Ơi! – home')}>
          <Logo />
        </Link>
        <ul className="ml-auto hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.to, pathname, search, item.end)
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`relative inline-flex h-11 items-center px-3 text-[0.9375rem] transition-opacity ${active ? 'opacity-100' : 'opacity-80 hover:opacity-100'}`}
                >
                  {t(item.key)}
                  {active && (
                    <motion.span layoutId="nav-underline" className="absolute inset-x-3 bottom-2 h-px bg-current" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />
                  )}
                </NavLink>
              </li>
            )
          })}
        </ul>
        <div className="ml-auto flex items-center lg:ml-2">
          <LangToggle />
          <ThemeToggle />
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t('nav.close') : t('nav.menu')}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            className="fixed inset-0 top-16 z-[999] overflow-y-auto bg-forest text-cream lg:hidden"
          >
            <ul className="container-page flex flex-col py-6">
              {[...NAV_ITEMS, { to: '/cam-nang', key: 'nav.guide' as DictKey }, { to: '/thoi-tiet', key: 'nav.weather' as DictKey }].map((item, i) => (
                <motion.li key={item.to} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 * i }}>
                  <Link to={item.to} className="block border-b border-white/10 py-4 font-display text-3xl">
                    {t(item.key)}
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
