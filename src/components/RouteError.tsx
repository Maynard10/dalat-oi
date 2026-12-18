import { RotateCcw } from 'lucide-react'
import { Link, useRouteError } from 'react-router'
import { useT } from '../i18n/useT'

/** Shown inside the layout (navbar stays) when a page throws. */
export function RouteError() {
  const t = useT()
  const err = useRouteError()
  // A stale tab after a deploy can request old lazy chunks: reloading fixes it.
  const chunk = err instanceof Error && /dynamically imported module|Importing a module script failed/i.test(err.message)
  return (
    <div className="container-page flex min-h-[70svh] flex-col justify-center py-32">
      <h1 className="max-w-xl text-[clamp(2rem,4.5vw,3.25rem)] leading-tight">{t.pick('Có gì đó chưa ổn', 'Something went wrong')}</h1>
      <p className="mt-4 max-w-lg text-lg text-muted">
        {chunk
          ? t.pick('Website vừa được cập nhật. Tải lại trang để dùng phiên bản mới.', 'The site was just updated. Reload to get the new version.')
          : t.pick('Trang này gặp lỗi khi hiển thị. Bạn thử tải lại, hoặc quay về trang chủ.', 'This page failed to render. Try reloading or go home.')}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          {t.pick('Tải lại', 'Reload')}
        </button>
        <Link to="/" className="btn btn-ghost">{t.pick('Về trang chủ', 'Go home')}</Link>
      </div>
    </div>
  )
}
