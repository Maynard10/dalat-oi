import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Suspense, useEffect } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { BottomNav } from '../components/layout/BottomNav'
import { Footer } from '../components/layout/Footer'
import { Navbar } from '../components/layout/Navbar'
import { Toaster } from '../components/ui/toast'
import { systemTheme, usePrefs } from '../stores/prefs'

function useApplyPrefs() {
  const theme = usePrefs((s) => s.theme)
  const lang = usePrefs((s) => s.lang)
  useEffect(() => {
    const apply = () => {
      const t = theme ?? systemTheme()
      document.documentElement.classList.toggle('dark', t === 'dark')
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#0f1813' : '#183d32')
    }
    apply()
    if (theme) return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [theme])
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
}

function PageFallback() {
  return (
    <div className="container-page pt-28" aria-busy="true">
      <div className="skeleton h-10 w-2/3 rounded-lg" />
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="skeleton aspect-[4/3] rounded-2xl" />
        ))}
      </div>
    </div>
  )
}

export function RootLayout() {
  useApplyPrefs()
  const { pathname } = useLocation()
  const reduce = useReducedMotion()
  return (
    <>
      <Navbar />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          id="main"
          key={pathname}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.12 } }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="min-h-[70vh]"
        >
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </motion.main>
      </AnimatePresence>
      <Footer />
      <BottomNav />
      <Toaster />
      <ScrollRestoration />
    </>
  )
}
