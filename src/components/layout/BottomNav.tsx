import { CalendarDays, Compass, Heart, Home, Map } from 'lucide-react'
import { NavLink } from 'react-router'
import { useT } from '../../i18n/useT'
import { useFavorites } from '../../stores/favorites'

const ITEMS = [
  { to: '/', icon: Home, key: 'nav.home', end: true },
  { to: '/kham-pha', icon: Compass, key: 'nav.explore' },
  { to: '/ban-do', icon: Map, key: 'nav.map' },
  { to: '/lich-trinh', icon: CalendarDays, key: 'nav.planner' },
  { to: '/yeu-thich', icon: Heart, key: 'nav.favorites' },
] as const

/** Phone navigation (≤ 5 destinations), respects the iOS home indicator. */
export function BottomNav() {
  const t = useT()
  const savedCount = useFavorites((s) => new Set(s.collections.flatMap((c) => c.placeIds)).size)
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-[1000] border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      aria-label={t.pick('Điều hướng nhanh', 'Quick navigation')}
    >
      <ul className="grid grid-cols-5">
        {ITEMS.map(({ to, icon: Icon, key, ...rest }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={'end' in rest}
              className={({ isActive }) =>
                `relative flex h-16 flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium transition-colors ${
                  isActive ? 'text-forest dark:text-sage' : 'text-muted'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="relative">
                    <Icon className="h-[1.375rem] w-[1.375rem]" strokeWidth={isActive ? 2.1 : 1.6} aria-hidden="true" />
                    {to === '/yeu-thich' && savedCount > 0 && (
                      <span className="absolute -right-2.5 -top-1.5 min-w-4 rounded-full bg-terracotta px-1 text-center text-[0.625rem] leading-4 text-white">
                        {savedCount}
                      </span>
                    )}
                  </span>
                  {t(key)}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
