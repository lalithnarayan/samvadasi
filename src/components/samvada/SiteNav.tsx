'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { SCRIPTS } from '@/lib/grammar'
import type { UIKey } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { stripLang, useSamvada } from './state'
import { Wordmark } from './Wordmark'
import { A11yMenu } from './A11y'
import { OmniSearch } from './OmniSearch'

/** 4 clean top-level tabs mapping onto live routes (zero broken links in Phase 1). */
const PRIMARY_TABS: { href: string; label: UIKey; matches: string[] }[] = [
  { href: '/path', label: 'tab.speak', matches: ['/today', '/path', '/script', '/practice', '/greetings'] },
  { href: '/build', label: 'tab.grammar', matches: ['/build', '/phrases'] },
  { href: '/subhashitas', label: 'tab.read', matches: ['/subhashitas', '/subhashita', '/packs', '/words'] },
  { href: '/verbs', label: 'tab.kosa', matches: ['/verbs', '/verb', '/nouns', '/noun'] },
]

/** Full chapter directory inside the frosted lapis overlay menu (.nvs). */
const OVERLAY_GROUPS: { title: UIKey; items: { href: string; label: UIKey }[] }[] = [
  {
    title: 'tab.speak',
    items: [
      { href: '/today', label: 'nav.today' },
      { href: '/path', label: 'nav.path' },
      { href: '/script', label: 'nav.script2' },
      { href: '/greetings', label: 'nav.greetings' },
      { href: '/practice', label: 'nav.practice' },
    ],
  },
  {
    title: 'tab.grammar',
    items: [
      { href: '/build', label: 'nav.build' },
      { href: '/phrases', label: 'nav.phrases' },
    ],
  },
  {
    title: 'tab.read',
    items: [
      { href: '/subhashitas', label: 'nav.subh' },
      { href: '/packs', label: 'nav.packs' },
      { href: '/words', label: 'nav.words' },
    ],
  },
  {
    title: 'tab.kosa',
    items: [
      { href: '/verbs', label: 'nav.verbs' },
      { href: '/nouns', label: 'nav.nouns' },
      { href: '/verb/01.1137', label: 'nav.oneVerb' },
    ],
  },
]

export function SiteNav() {
  const path = stripLang(usePathname())
  const { sc, tr, set, query, t, base } = useSamvada()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/18 bg-lapis/65 text-[#F7F5F0] shadow-[0_8px_30px_rgb(0_0_0/0.22)] backdrop-blur-xl backdrop-saturate-150">
        <div className="wrap relative flex flex-wrap items-center gap-x-4 gap-y-2.5 py-3">
          {/* 2×2 architectural menu button */}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label={t('nav.more')}
            aria-expanded={menuOpen}
            className="grid size-9 shrink-0 grid-cols-2 place-items-center gap-1 rounded-[4px] border border-white/25 bg-black/15 p-2 transition-colors hover:border-white"
          >
            <span className="size-1.5 bg-white" />
            <span className="size-1.5 bg-white" />
            <span className="size-1.5 bg-white" />
            <span className="size-1.5 bg-[#F07A57]" />
          </button>

          <Link href={base + '/' + query} className="flex min-h-10 items-baseline gap-2 no-underline">
            <Wordmark tone="light" className="text-[28px] leading-[1.2]" />
          </Link>

          <span className="hidden h-5 w-px bg-white/22 md:inline-block" aria-hidden />

          {/* 4 clean primary tabs + All 119 */}
          <nav aria-label={t('nav.main')} className="order-3 flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto">
            {PRIMARY_TABS.map((tab) => {
              const on = tab.matches.some((m) => path === m || path.startsWith(m + '/'))
              return (
                <Link
                  key={tab.href}
                  href={base + tab.href + query}
                  aria-current={on ? 'page' : undefined}
                  className={cn(
                    'relative shrink-0 px-3 py-2 text-[14px] font-semibold no-underline transition-colors',
                    on ? 'text-[#FFFAEA]' : 'text-white/65 hover:text-white'
                  )}
                >
                  {t(tab.label)}
                  {on && <span aria-hidden className="absolute inset-x-3 -bottom-[13px] h-[2px] bg-[#F07A57]" />}
                </Link>
              )
            })}
            <Link
              href={base + '/learn' + query}
              aria-current={path === '/learn' || path.startsWith('/learn/') ? 'page' : undefined}
              className={cn(
                'relative shrink-0 px-3 py-2 text-[14px] font-semibold no-underline transition-colors',
                path === '/learn' || path.startsWith('/learn/') ? 'text-[#FFFAEA]' : 'text-white/65 hover:text-white'
              )}
            >
              All 119
              {(path === '/learn' || path.startsWith('/learn/')) && (
                <span aria-hidden className="absolute inset-x-3 -bottom-[13px] h-[2px] bg-[#F07A57]" />
              )}
            </Link>
            <Link
              href={base + '/quick' + query}
              aria-current={path === '/quick' ? 'page' : undefined}
              className={cn(
                'relative hidden shrink-0 px-2.5 py-2 text-[13px] font-medium no-underline transition-colors lg:inline-flex',
                path === '/quick' ? 'text-[#FFFAEA]' : 'text-white/55 hover:text-white'
              )}
            >
              Quick view
            </Link>
          </nav>

          <span className="flex-1" />

          <div className="hidden md:block">
            <OmniSearch />
          </div>

          <div role="group" aria-label={t('nav.script')} className="seg bg-black/15">
            {SCRIPTS.map((x) => (
              <button
                key={x.id}
                onClick={() => set({ sc: x.id })}
                aria-pressed={sc === x.id}
                className={cn(
                  'min-h-9 min-w-9 border-r border-white/18 px-2 text-[14px] last:border-r-0 transition-colors',
                  sc === x.id ? 'bg-[#F2F1ED] font-bold text-[#1D1C19]' : 'text-white/80 hover:bg-white/10'
                )}
                style={{ fontFamily: x.font }}
              >
                {x.short}<span className="sr-only"> {x.name}</span>
              </button>
            ))}
          </div>

          <button
            onClick={() => set({ tr: !tr })}
            aria-pressed={tr}
            className={cn(
              'min-h-9 rounded-[4px] border border-white/25 px-2.5 font-mono text-[11px] font-semibold tracking-[0.08em] uppercase transition-colors',
              tr ? 'bg-[#F2F1ED] text-[#1D1C19]' : 'bg-black/15 text-white/80 hover:border-white'
            )}
          >
            {tr ? 'IAST' : 'IAST off'}
          </button>

          <A11yMenu />
        </div>

        {/* Hairline intersection 4-point star */}
        <span aria-hidden className="star-mark pointer-events-none absolute -bottom-[7px] left-[clamp(18px,4vw,52px)] hidden text-[13px] text-white/75 sm:inline-flex">✦</span>
      </header>

      {/* Full-viewport frosted lapis chapter overlay (.nvs) */}
      {menuOpen && (
        <div role="dialog" aria-modal="true" aria-label={t('nav.main')} className="nvs-overlay fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto text-[#F7F5F0]">
          <div className="wrap flex items-center justify-between border-b border-white/20 py-4">
            <Wordmark tone="light" className="text-[30px] leading-[1.2]" />
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close"
              className="inline-flex h-10 items-center gap-2 rounded-[4px] border border-white/30 px-3.5 font-mono text-[11px] tracking-[0.14em] text-white uppercase hover:border-white"
            >
              <span>Close</span>
              <X className="size-4" />
            </button>
          </div>

          <div className="wrap grid flex-1 items-center gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
            {OVERLAY_GROUPS.map((g, gi) => (
              <div key={g.title} className="flex flex-col gap-3 border-l border-white/20 pl-5">
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#C8A86B] uppercase">0{gi + 1} · {t(g.title)}</span>
                <ul className="m-0 flex list-none flex-col gap-2 p-0">
                  {g.items.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={base + item.href + query}
                        onClick={() => setMenuOpen(false)}
                        className="serif-disp block text-[clamp(26px,2.8vw,38px)] leading-[1.15] text-[#F7F5F0]/90 no-underline transition-colors hover:text-[#F08563]"
                      >
                        {t(item.label)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="wrap flex flex-wrap items-center justify-between gap-4 border-t border-white/20 py-4 font-mono text-[11px] tracking-[0.14em] text-white/70 uppercase">
            <span>संवदसि · Conversational Sanskrit</span>
            <Link href={base + '/support' + query} onClick={() => setMenuOpen(false)} className="text-white underline-offset-4 hover:underline">
              {t('nav.support')}
            </Link>
          </div>
        </div>
      )}
    </>
  )
}
