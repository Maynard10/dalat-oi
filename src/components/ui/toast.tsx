import { AnimatePresence, motion } from 'motion/react'
import { Check } from 'lucide-react'
import { create } from 'zustand'

interface ToastState {
  items: { id: number; text: string }[]
  show: (text: string) => void
}

let n = 0
export const useToast = create<ToastState>()((set, get) => ({
  items: [],
  show: (text) => {
    const id = ++n
    set({ items: [...get().items.slice(-2), { id, text }] })
    setTimeout(() => set({ items: get().items.filter((i) => i.id !== id) }), 2600)
  },
}))

export const toast = (text: string) => useToast.getState().show(text)

export function Toaster() {
  const items = useToast((s) => s.items)
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[1200] flex flex-col items-center gap-2 px-4 md:bottom-8"
      role="status"
      aria-live="polite"
    >
      <AnimatePresence>
        {items.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, transition: { duration: 0.15 } }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="flex items-center gap-2 rounded-full bg-forest px-4 py-2.5 text-sm text-cream shadow-lg dark:bg-sage dark:text-forest"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
