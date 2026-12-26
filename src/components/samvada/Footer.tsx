'use client'
import Link from 'next/link'
import { Wordmark } from './Wordmark'
import { useSamvada } from './state'
import type { UIKey } from '@/lib/i18n'

export const FOOT_LINKS: { href: string; label: UIKey }[] = [
  { href: '/today', label: 'nav.today' },
  { href: '/path', label: 'nav.path' },
  { href: '/script', label: 'nav.script2' },
  { href: '/phrases', label: 'nav.phrases' },
  { href: '/verbs', label: 'nav.verbs' },
  { href: '/verb/01.1137', label: 'nav.oneVerb' },
  { href: '/nouns', label: 'nav.nouns' },
  { href: '/words', label: 'nav.words' },
  { href: '/build', label: 'nav.build' },
  { href: '/packs', label: 'nav.packs' },
  { href: '/greetings', label: 'nav.greetings' },
  { href: '/subhashitas', label: 'nav.subh' },
  { href: '/practice', label: 'nav.practice' },
  { href: '/support', label: 'nav.support' },
]

export function Footer() {
  const { t, query, base } = useSamvada()
  return (
    <footer className="relative overflow-hidden border-t border-white/15 bg-lapis-deep text-[#F7F5F0]">
      <div className="wrap py-12">
        <div className="relative border border-white/20 p-6 sm:p-10">
          <span aria-hidden className="star-mark absolute -top-[7px] -left-[7px] text-[13px] text-white/75">✦</span>
          <span aria-hidden className="star-mark absolute -top-[7px] -right-[7px] text-[13px] text-white/75">✦</span>
          <span aria-hidden className="star-mark absolute -bottom-[7px] -left-[7px] text-[13px] text-white/75">✦</span>
          <span aria-hidden className="star-mark absolute -right-[7px] -bottom-[7px] text-[13px] text-white/75">✦</span>

          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/15 pb-8">
            <Wordmark tone="light" className="text-[clamp(44px,8vw,96px)] leading-[1.05]" />
            <div className="flex flex-wrap gap-3">
              <Link href={base + '/path' + query} className="btn-paper px-5 py-3 no-underline">
                <span>{t('cta.beginZero')}</span>
                <span aria-hidden>→</span>
              </Link>
              <Link href={base + '/verbs' + query} className="inline-flex items-center gap-2 rounded-[4px] border border-white/35 px-5 py-3 font-mono text-[11px] font-medium tracking-[0.14em] text-white uppercase no-underline transition-colors hover:border-white hover:bg-white/10">
                <span>{t('cta.openKosa')}</span>
                <span aria-hidden>→</span>
              </Link>
            </div>
          </div>

          <nav aria-label={t('nav.more')} className="flex flex-wrap gap-x-6 gap-y-2.5 pt-6 text-[14px] font-medium text-white/85">
            {FOOT_LINKS.map((l) => (
              <Link key={l.href} href={base + l.href + query} className="underline-offset-4 hover:text-white hover:underline">
                {t(l.label)}
              </Link>
            ))}
            <a href="https://github.com/lalithnarayan/samvadasi" className="underline-offset-4 hover:text-white hover:underline">GitHub</a>
          </nav>

          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 border-t border-white/12 pt-5 font-mono text-[11px] leading-relaxed tracking-[0.06em] text-white/65">
            <span>{t('f.means')}</span>
            <span>{t('f.va')} <a className="text-white/90 underline underline-offset-2" href="https://github.com/ambuda-org/vidyut">Vidyut</a> {t('f.vb')}</span>
            <span>{t('f.fonts')}</span>
            <span>{t('f.oss')}</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
