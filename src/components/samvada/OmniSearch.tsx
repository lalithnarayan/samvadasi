'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { toScript } from '@/lib/grammar'
import { loadIndex, searchLocal, type Hit } from '@/lib/verbSearch'
import { cn } from '@/lib/utils'
import { useSamvada } from './state'

/**
 * Global 258k-form reverse lookup (⌘K / '/').
 * Reuses the existing `/search-index` client cache for instant root matching and `/search?q=`
 * (edge-cached) for full conjugated-form reverse analysis (e.g. `गच्छामि`, `gacchati`, `गतवती`).
 */
export function OmniSearch({ variant = 'bar', className }: { variant?: 'bar' | 'hero'; className?: string }) {
  const router = useRouter()
  const { sc, query, base, t } = useSamvada()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [hits, setHits] = useState<Hit[]>([])
  const [busy, setBusy] = useState(false)
  const cache = useRef(new Map<string, Hit[]>())
  const inputRef = useRef<HTMLInputElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(true)
        requestAnimationFrame(() => inputRef.current?.focus())
      } else if (e.key === 'Escape' && open) {
        setOpen(false)
        inputRef.current?.blur()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  useEffect(() => {
    if (!open) return
    let live = true
    const ctl = new AbortController()
    const key = q.trim()
    loadIndex().then((rows) => {
      if (live) setHits((prev) => cache.current.get(key) || (rows.length ? searchLocal(rows, key, 10) : prev))
    })
    if (!key || cache.current.has(key)) return () => { live = false }
    const timer = setTimeout(() => {
      setBusy(true)
      fetch('/search?q=' + encodeURIComponent(key), { signal: ctl.signal })
        .then((r) => r.json())
        .then(async (server: Hit[]) => {
          const local = searchLocal(await loadIndex(), key, 10)
          const merged = [...server, ...local.filter((h) => !server.some((x) => x.slug === h.slug))].slice(0, 10)
          cache.current.set(key, merged)
          if (live) setHits(merged)
        })
        .catch(() => {})
        .finally(() => { if (live) setBusy(false) })
    }, 200)
    return () => { live = false; clearTimeout(timer); ctl.abort() }
  }, [q, open])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const val = q.trim()
    if (!val) return
    setOpen(false)
    router.push(base + '/verbs?q=' + encodeURIComponent(val) + '&scope=all' + (query ? '&' + query.slice(1) : ''))
  }

  const pick = (slug: string) => {
    setOpen(false)
    setQ('')
    router.push(base + `/verb/${slug}${query}`)
  }

  const hero = variant === 'hero'
  const font = `var(--font-sk-${sc})`

  return (
    <div ref={wrapRef} className={cn('relative', hero ? 'w-full max-w-[340px]' : 'w-[200px] lg:w-[240px]', className)}>
      <form onSubmit={submit} role="search" className={cn(
        'flex items-center gap-2 rounded-[4px] border border-white/28 text-[#F7F5F0] transition-colors focus-within:border-white/75',
        hero
          ? 'h-[46px] bg-white/10 px-3.5 backdrop-blur-md focus-within:bg-white/15'
          : 'h-[36px] bg-black/15 px-2.5 focus-within:bg-black/25'
      )}>
        <Search aria-hidden className="size-3.5 shrink-0 text-white/75" />
        <input
          ref={inputRef}
          type="search"
          value={q}
          onFocus={() => setOpen(true)}
          onChange={(e) => { setQ(e.target.value); setOpen(true) }}
          placeholder={t('om.ph')}
          aria-label={t('om.aria')}
          className="min-w-0 flex-1 bg-transparent text-[13px] text-white outline-none placeholder:text-white/65"
        />
        {q ? (
          <button type="button" onClick={() => setQ('')} aria-label="Clear" className="text-white/70 hover:text-white">
            <X className="size-3.5" />
          </button>
        ) : (
          <kbd className="hidden shrink-0 rounded-[3px] border border-white/25 px-1.5 py-0.5 font-mono text-[10px] text-white/70 sm:inline-block">⌘K</kbd>
        )}
      </form>

      {open && (
        <div
          role="listbox"
          aria-label={t('om.aria')}
          className="absolute top-[calc(100%+6px)] right-0 z-50 w-[min(420px,92vw)] overflow-hidden rounded-[4px] border border-white/25 bg-[#033459] text-[#F7F5F0] shadow-[0_18px_40px_-14px_rgb(0_0_0/0.55)]"
        >
          <div className="flex items-center justify-between border-b border-white/15 px-3 py-2 font-mono text-[10px] tracking-[0.14em] text-white/65 uppercase">
            <span>{busy ? '…' : t('om.hint')}</span>
            <span>{hits.length}</span>
          </div>
          {hits.length === 0 ? (
            <p className="m-0 px-3.5 py-4 text-[13px] text-white/70">{busy ? '…' : t('vb.noFound')}</p>
          ) : (
            <ul className="m-0 max-h-[300px] list-none overflow-y-auto p-0">
              {hits.map((h) => (
                <li key={h.slug} className="border-b border-white/10 last:border-b-0">
                  <button
                    type="button"
                    onClick={() => pick(h.slug)}
                    className="flex w-full items-baseline gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-white/10"
                  >
                    <span className="shrink-0 text-[18px] font-bold text-[#FFFAEA]" style={{ fontFamily: font }}>
                      {toScript(h.display, sc)}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[13px] text-white/85">{h.meaning}</span>
                    <span className="shrink-0 font-mono text-[10px] text-[#C8A86B]">{h.code}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {q.trim() && (
            <button
              type="button"
              onClick={submit}
              className="flex w-full items-center justify-between border-t border-white/18 bg-black/25 px-3.5 py-2.5 font-mono text-[11px] font-medium text-[#F08563] transition-colors hover:bg-[#F2F1ED] hover:text-[#1D1C19]"
            >
              <span>{t('om.allFor', { q: q.trim() })}</span>
              <span aria-hidden>→</span>
            </button>
          )}
        </div>
      )}
    </div>
  )
}
