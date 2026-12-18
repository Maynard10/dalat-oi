import { useEffect } from 'react'
import { useLocation } from 'react-router'

export const SITE_URL = 'https://maynard10.github.io/dalat-oi'

function setMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = value
}

interface Props {
  title: string
  description: string
  image?: string
  jsonLd?: object
  /** Personal pages (favorites) and 404 should not be indexed. */
  noindex?: boolean
}

/** Client-side title/meta for navigation; scripts/prerender.mjs writes the same tags into static HTML. */
export function Seo({ title, description, image, jsonLd, noindex }: Props) {
  const { pathname } = useLocation()
  useEffect(() => {
    const full = title.includes('Đà Lạt Ơi!') ? title : `${title} | Đà Lạt Ơi!`
    document.title = full
    const clean = pathname.replace(/^\/dalat-oi/, '')
    const url = `${SITE_URL}${clean.endsWith('/') ? clean : `${clean}/`}`
    const img = image ?? `${SITE_URL}/og-image.jpg`
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', full)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:image', img)
    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'robots', noindex ? 'noindex' : 'index, follow')
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!link) {
      link = document.createElement('link')
      link.rel = 'canonical'
      document.head.appendChild(link)
    }
    link.href = url
    let script = document.getElementById('ld-json') as HTMLScriptElement | null
    if (jsonLd) {
      if (!script) {
        script = document.createElement('script')
        script.type = 'application/ld+json'
        script.id = 'ld-json'
        document.head.appendChild(script)
      }
      script.textContent = JSON.stringify(jsonLd)
    } else script?.remove()
  }, [title, description, image, jsonLd, noindex, pathname])
  return null
}
