import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, CloseIcon } from '@/components/ui'
import { getProducts, ui } from '@/data'
import { useAsyncData } from '@/hooks/useAsyncData'
import { useLocale } from '@/hooks/useLocale'

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" className="size-5">
      <circle cx="10" cy="10" r="7" />
      <path d="m15 15 6 6" />
    </svg>
  )
}

export function CatalogSearch({ onClose }: { onClose: () => void }) {
  const { t } = useLocale()
  const [value, setValue] = useState('')
  const navigate = useNavigate()
  const query = value.trim()
  const resultsPath = '/products?' + new URLSearchParams({ q: query }) + '#catalog-search'

  return (
    <form onSubmit={event => {
      event.preventDefault()
      if (!query) return
      onClose()
      navigate(resultsPath)
    }}>
      <div className="border-line focus-within:border-primary-600 flex rounded-md border bg-white focus-within:ring-2 focus-within:ring-primary-100">
        <input type="search" value={value} onChange={event => setValue(event.target.value)}
          aria-label={t(ui.products.searchPlaceholder)} placeholder={t(ui.products.searchPlaceholder)}
          className="h-12 min-w-0 flex-1 px-3 text-sm outline-none" />
        <button type="submit" aria-label={t(ui.labels.search)} disabled={!query}
          className="text-primary-600 grid w-12 place-items-center disabled:text-steel">
          <SearchIcon />
        </button>
      </div>
      {query && <Matches key={query} query={query} path={resultsPath} onClose={onClose} />}
    </form>
  )
}

function Matches({ query, path, onClose }: { query: string; path: string; onClose: () => void }) {
  const { t } = useLocale()
  const { data, loading, error } = useAsyncData(() => getProducts({ query }), [query])

  if (loading || error || !data?.length) {
    return (
      <output className="text-ink-muted mt-4 block text-sm">
        {loading ? t(ui.states.loading) : error ? t(ui.states.loadFailedTitle) :
          t({ th: 'ไม่พบสินค้า ลองค้นหาด้วยชื่อรุ่นอื่น', en: 'No products found. Try another model.' })}
      </output>
    )
  }

  return (
    <div className="divide-line mt-3 divide-y text-sm">
      {data.slice(0, 4).map(product => (
        <Link key={product.slug} to={`/products/${product.slug}`} onClick={onClose}
          className="hover:bg-primary-50 flex items-center gap-3 py-3">
          {product.card && <img alt="" src={product.card.src} className="size-12 shrink-0 object-contain" />}
          <span className="min-w-0 [overflow-wrap:anywhere]">
            <span className="text-ink-muted block text-xs">{product.model}</span>
            {product.name}
          </span>
        </Link>
      ))}
      <Link to={path} onClick={onClose} className="text-primary-600 flex min-h-12 items-center justify-between gap-3 font-medium">
        {t({ th: 'ดูผลการค้นหาทั้งหมด', en: 'View all results' })} ({data.length})
        <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </div>
  )
}

export function CatalogSearchButton() {
  const { t } = useLocale()
  const ref = useRef<HTMLDialogElement>(null)
  const { key } = useLocation()
  useEffect(() => {
    ref.current?.close()
  }, [key])
  const [session, setSession] = useState(0)
  const label = t({ th: 'ค้นหาสินค้า', en: 'Search products' })

  return (
    <>
      <button type="button" aria-label={label} aria-haspopup="dialog" title={label}
        className="text-navy-900 hover:bg-primary-50 hidden size-11 place-items-center rounded-md sm:grid"
        onClick={() => {
          ref.current?.showModal()
          ref.current?.querySelector('input')?.focus()
        }}>
        <SearchIcon />
      </button>
      <dialog ref={ref} onClose={() => setSession(previous => previous + 1)} aria-label={label}
        className="rounded-card text-ink mx-auto mt-[12dvh] max-h-[80dvh] w-[min(34rem,90vw)] bg-white p-6 shadow-xl backdrop:bg-navy-950/60">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">{label}</h2>
          <button type="button" className="grid size-11 place-items-center" onClick={() => ref.current?.close()}
            aria-label={t({ th: 'ปิด', en: 'Close' })}>
            <CloseIcon aria-hidden="true" className="size-5" />
          </button>
        </div>
        <CatalogSearch key={session} onClose={() => ref.current?.close()} />
      </dialog>
    </>
  )
}
