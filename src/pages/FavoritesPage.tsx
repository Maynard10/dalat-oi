import { Check, FolderPlus, Heart, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { PlaceCard } from '../components/place/PlaceCard'
import { Seo } from '../components/Seo'
import { toast } from '../components/ui/toast'
import { getPlaceById } from '../data/places'
import { useT } from '../i18n/useT'
import { useFavorites } from '../stores/favorites'

export default function FavoritesPage() {
  const t = useT()
  const { collections, toggleIn, createCollection, renameCollection, deleteCollection } = useFavorites()
  const [active, setActive] = useState(collections[0]?.id ?? 'want')
  const [newName, setNewName] = useState('')
  const [editing, setEditing] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const col = collections.find((c) => c.id === active) ?? collections[0]
  const places = (col?.placeIds ?? []).map(getPlaceById).filter((p) => p != null)
  const name = (c: (typeof collections)[number]) => (t.lang === 'en' && c.nameEn ? c.nameEn : c.name)

  return (
    <div className="container-page pb-10 pt-24 md:pt-32">
      <Seo title="Địa điểm yêu thích" description="Bộ sưu tập địa điểm Đà Lạt bạn đã lưu, chỉ lưu trên thiết bị của bạn." noindex />
      <header className="max-w-3xl">
        <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] leading-[1]">{t.pick('Yêu thích', 'Saved places')}</h1>
        <p className="mt-4 text-lg text-muted">
          {t.pick('Lưu trên trình duyệt của bạn, không cần tài khoản. Bấm biểu tượng trái tim ở bất kỳ địa điểm nào để thêm vào “Muốn đi”.', 'Stored in your browser, no account needed. Tap the heart on any place to add it to “Want to go”.')}
        </p>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <aside className="min-w-0 lg:col-span-3">
          <ul className="flex gap-2 overflow-x-auto no-scrollbar lg:flex-col lg:overflow-visible" role="tablist" aria-label={t.pick('Bộ sưu tập', 'Collections')}>
            {collections.map((c) => (
              <li key={c.id} className="shrink-0">
                {editing === c.id ? (
                  <form
                    className="flex gap-1"
                    onSubmit={(e) => {
                      e.preventDefault()
                      if (editName.trim()) renameCollection(c.id, editName)
                      setEditing(null)
                    }}
                  >
                    <input className="field h-11 min-h-0" value={editName} onChange={(e) => setEditName(e.target.value)} autoFocus aria-label={t.pick('Tên bộ sưu tập', 'Collection name')} maxLength={40} />
                    <button type="submit" className="btn btn-ghost btn-icon" aria-label={t('common.save')}><Check className="h-4 w-4" /></button>
                  </form>
                ) : (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={c.id === col?.id}
                    onClick={() => setActive(c.id)}
                    className={`flex w-full items-center justify-between gap-4 rounded-full px-4 py-2.5 text-left transition-colors lg:rounded-xl ${c.id === col?.id ? 'bg-forest text-cream dark:bg-sage dark:text-forest' : 'hover:bg-surface'}`}
                  >
                    <span>{name(c)}</span>
                    <span className="text-sm tabular-nums opacity-75">{c.placeIds.length}</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
          <form
            className="mt-6 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (!newName.trim()) return
              const id = createCollection(newName)
              setActive(id)
              setNewName('')
              toast(t.pick('Đã tạo bộ sưu tập', 'Collection created'))
            }}
          >
            <label htmlFor="new-col" className="sr-only">{t.pick('Tên bộ sưu tập mới', 'New collection name')}</label>
            <input id="new-col" className="field" placeholder={t.pick('Bộ sưu tập mới…', 'New collection…')} value={newName} onChange={(e) => setNewName(e.target.value)} maxLength={40} />
            <button type="submit" className="btn btn-ghost btn-icon shrink-0" aria-label={t.pick('Tạo bộ sưu tập', 'Create collection')}>
              <FolderPlus className="h-5 w-5" />
            </button>
          </form>
        </aside>

        <section className="min-w-0 lg:col-span-9" aria-live="polite">
          {col && (
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] leading-tight">{name(col)}</h2>
              {!col.builtIn && (
                <>
                  <button type="button" className="btn btn-ghost btn-icon" onClick={() => { setEditing(col.id); setEditName(col.name) }} aria-label={t.pick('Đổi tên', 'Rename')}>
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    onClick={() => {
                      if (window.confirm(t.pick(`Xóa bộ sưu tập “${col.name}”?`, `Delete “${col.name}”?`))) {
                        deleteCollection(col.id)
                        setActive('want')
                      }
                    }}
                    aria-label={t.pick('Xóa bộ sưu tập', 'Delete collection')}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>
          )}
          {places.length === 0 ? (
            <div className="rounded-[1.5rem] bg-surface px-6 py-16 text-center">
              <Heart className="mx-auto h-10 w-10 text-terracotta" strokeWidth={1.5} aria-hidden="true" />
              <p className="mt-4 font-display text-2xl">{t.pick('Chưa có địa điểm nào ở đây', 'Nothing here yet')}</p>
              <Link to="/kham-pha" className="btn btn-primary mt-6">{t.pick('Đi tìm vài nơi', 'Find some places')}</Link>
            </div>
          ) : (
            <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
              {places.map((p) => (
                <li key={p.id}>
                  <PlaceCard place={p} />
                  <details className="mt-2 text-sm">
                    <summary className="cursor-pointer py-2 text-muted hover:text-ink">{t.pick('Chuyển vào bộ sưu tập…', 'Add to collection…')}</summary>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {collections.map((c) => (
                        <button key={c.id} type="button" className="chip text-xs" aria-pressed={c.placeIds.includes(p.id)} onClick={() => toggleIn(c.id, p.id)}>
                          {name(c)}
                        </button>
                      ))}
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
