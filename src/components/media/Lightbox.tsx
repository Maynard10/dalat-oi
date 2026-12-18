import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { IMAGE_CREDITS } from '../../data/places'
import { useT } from '../../i18n/useT'
import { imageUrl } from './Picture'

export function Lightbox({ keys, index, onClose, onIndex }: { keys: string[]; index: number | null; onClose: () => void; onIndex: (i: number) => void }) {
  const t = useT()
  useEffect(() => {
    if (index == null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onIndex((index + 1) % keys.length)
      if (e.key === 'ArrowLeft') onIndex((index - 1 + keys.length) % keys.length)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [index, keys.length, onClose, onIndex])

  const key = index != null ? keys[index] : null
  const c = key ? IMAGE_CREDITS[key] : null
  return createPortal(
    <AnimatePresence>
      {key && c && (
        <motion.div
          className="fixed inset-0 z-[1200] flex flex-col bg-black/92 text-white"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label={c.alt}
        >
          <div className="flex items-center justify-between p-3">
            <span className="px-2 text-sm text-white/70 tabular-nums">
              {index! + 1} / {keys.length}
            </span>
            <button type="button" autoFocus onClick={onClose} className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10" aria-label={t('common.close')}>
              <X className="h-6 w-6" />
            </button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-2" onClick={onClose}>
            <motion.img
              key={key}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              src={imageUrl(key, c.widths[c.widths.length - 1])}
              alt={c.alt}
              className="max-h-full max-w-full object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            {keys.length > 1 && (
              <>
                <button type="button" onClick={(e) => { e.stopPropagation(); onIndex((index! - 1 + keys.length) % keys.length) }} className="absolute left-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 hover:bg-white/20" aria-label={t.pick('Ảnh trước', 'Previous photo')}>
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button type="button" onClick={(e) => { e.stopPropagation(); onIndex((index! + 1) % keys.length) }} className="absolute right-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 hover:bg-white/20" aria-label={t.pick('Ảnh tiếp', 'Next photo')}>
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>
          <p className="p-4 text-center text-xs text-white/70">
            {c.alt}. {t('common.photo')}: {c.credit}, {c.license},{' '}
            <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
              Wikimedia Commons
            </a>
          </p>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
