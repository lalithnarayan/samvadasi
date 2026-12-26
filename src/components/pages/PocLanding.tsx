'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import { useSamvada } from '@/components/samvada/state'
import { Dock } from '@/components/samvada/Dock'
import { HalftoneSkyCanvas } from '@/components/samvada/HalftoneSkyCanvas'
import { PocStageCanvas } from '@/components/samvada/PocStageCanvas'
import { Speak } from '@/components/samvada/Speak'
import { Wordmark } from '@/components/samvada/Wordmark'
import { OmniSearch } from '@/components/samvada/OmniSearch'
import { ART } from '@/lib/art'
import { cellFor, iast, joinWords, splitScript, subject, toScript, WHENS, type DhatuLite } from '@/lib/grammar'
import { sentence, subjectLabel } from '@/lib/i18n'
import { cn } from '@/lib/utils'

type Props = {
  gam: DhatuLite | null
}

const SKY_CUE: Record<string, { label: string; sunX: string; sunY: string; color: string }> = {
  lat: { label: 'Clear Day', sunX: '62%', sunY: '18%', color: '#FFF4D2' },
  kta: { label: 'Warm Dusk', sunX: '76%', sunY: '54%', color: '#FF9A62' },
  lan: { label: 'Deep Twilight', sunX: '80%', sunY: '66%', color: '#E07A5F' },
  lrt: { label: 'Dawn Horizon', sunX: '28%', sunY: '58%', color: '#FFD28A' },
  lot: { label: 'Morning Breeze', sunX: '42%', sunY: '32%', color: '#FFEAB5' },
  vidhi: { label: 'Starlit Night', sunX: '70%', sunY: '20%', color: '#DCE8FF' },
}

const GO = { base: 'go', third: 'goes', past: 'went', tail: '' }

/** Angled 1px white elbow dot-leader callout pointing directly from a Sanskrit ending. */
function CalloutLeader({ dir, line1, line2 }: { dir: 'up' | 'down'; line1: string; line2: string }) {
  return (
    <span className="inline-flex items-start gap-2 select-none">
      <svg
        aria-hidden
        width="30"
        height="26"
        viewBox="0 0 30 26"
        className={cn('shrink-0 overflow-visible', dir === 'down' && 'scale-y-[-1]')}
      >
        <circle cx="3" cy="23" r="2.2" fill="#FFFAEA" />
        <polyline points="3,23 13,5 29,5" fill="none" stroke="rgba(255,250,234,0.72)" strokeWidth="1" />
      </svg>
      <span className="flex flex-col leading-tight">
        <span className="font-serif text-[16px] italic text-[#FFFAEA]">— {line1}</span>
        <span className="font-mono text-[10px] tracking-[0.06em] text-white/75">{line2}</span>
      </span>
    </span>
  )
}

export function PocLandingClient({ gam }: Props) {
  const { lang, base, query, per, num, gen, when, sc, tr, t, set, subj, morph } = useSamvada()

  const progressRef = useRef(0)
  const velocityRef = useRef(0)
  const lenisRef = useRef<Lenis | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const [shot, setShot] = useState<0 | 1>(0)
  const [scrollPct, setScrollPct] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(false)
  const gesture = { per, gen: (gen === 'f' ? 1 : 0) as 0 | 1, nonce: morph }

  // Sync reduced-motion from Aa menu (`data-motion='less'`) or OS preference
  useEffect(() => {
    const check = () => {
      const attr = document.documentElement.dataset.motion === 'less'
      const media = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      setReducedMotion(attr || media)
    }
    check()
    const obs = new MutationObserver(check)
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] })
    return () => obs.disconnect()
  }, [])

  // Continuous reversible scroll progress [0..1] across 300vh stage
  useEffect(() => {
    const lenis = reducedMotion ? null : new Lenis({ duration: 1.05, smoothWheel: true })
    lenisRef.current = lenis
    let raf = 0

    const updateScroll = (vel = 0) => {
      const el = trackRef.current
      if (!el) return
      const max = Math.max(1, el.offsetHeight - window.innerHeight)
      const raw = Math.max(0, Math.min(1, window.scrollY / max))
      progressRef.current = raw
      velocityRef.current = vel
      const nextShot: 0 | 1 = raw >= 0.60 ? 1 : 0
      setShot((prev) => (prev === nextShot ? prev : nextShot))
      setScrollPct(Math.round(raw * 100))
    }

    const onScroll = () => updateScroll(0)
    window.addEventListener('scroll', onScroll, { passive: true })

    if (lenis) {
      lenis.on('scroll', (e: { velocity: number }) => updateScroll(e.velocity || 0))
      const loop = (time: number) => {
        lenis.raf(time)
        raf = requestAnimationFrame(loop)
      }
      raf = requestAnimationFrame(loop)
    } else {
      updateScroll(0)
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      lenisRef.current = null
      lenis?.destroy()
    }
  }, [reducedMotion])

  const jumpToShot = (target: 0 | 1) => {
    const el = trackRef.current
    if (!el) return
    const max = Math.max(1, el.offsetHeight - window.innerHeight)
    const y = target === 0 ? 0 : Math.round(max * 0.90)
    if (lenisRef.current) {
      lenisRef.current.scrollTo(y)
    } else {
      window.scrollTo({ top: y, behavior: reducedMotion ? 'auto' : 'smooth' })
    }
  }

  // Keyboard 2-stop snap support
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      if (e.key === 'PageDown') { e.preventDefault(); jumpToShot(1) }
      if (e.key === 'PageUp') { e.preventDefault(); jumpToShot(0) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const cell = gam ? cellFor(gam, when, subj) : null
  const mainForm = cell || { form: 'गच्छामि', stem: 'गच्छा', end: 'मि' }
  const words = joinWords([subj.sk, mainForm.form])

  const partnerPer = per === 'u' ? 'm' : 'u'
  const partnerSubj = subject(partnerPer, num, gen)
  const partnerCell = gam ? cellFor(gam, when, partnerSubj) : null
  const partnerForm = partnerCell || { form: 'गच्छसि', stem: 'गच्छ', end: 'सि' }
  const partnerWords = joinWords([partnerSubj.sk, partnerForm.form])

  // Split stem/ending so only the ending carries the accent colour, as on the home hero.
  const [stemPart, endPart] = splitScript(mainForm.stem, mainForm.end, sc)
  const [pStem, pEnd] = splitScript(partnerForm.stem, partnerForm.end, sc)
  const line = sentence(lang, subj, when, GO)
  const partnerLine = sentence(lang, partnerSubj, when, GO)
  const heroFont = sc === 'deva' ? 'var(--font-sk-deva)' : `var(--font-sk-${sc})`

  const activeWhen = WHENS.find((w) => w.id === when) ?? WHENS[2]

  return (
    <div ref={trackRef} className="relative min-h-[300vh] bg-[#015186] text-[#F7F5F0]">
      {/* Fixed Full-Viewport Stage */}
      <div className="fixed inset-0 overflow-hidden">
        {/* Layer 1 & 2: Tense-reactive Lapis sky + Sun/Moon position + moving halftone clouds */}
        <div className={cn('sky-tone', `sky-${when}`)} />
        <div
          aria-hidden
          className="pointer-events-none fixed h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-700"
          style={{
            left: (SKY_CUE[when] || SKY_CUE.lat).sunX,
            top: (SKY_CUE[when] || SKY_CUE.lat).sunY,
            background: `radial-gradient(circle, ${(SKY_CUE[when] || SKY_CUE.lat).color} 0%, transparent 72%)`,
            opacity: 0.85,
          }}
        />
        <HalftoneSkyCanvas scrollProgressRef={progressRef} />

        {/* Layer 3: Continuous WebGL Curtain + Verandah Stage */}
        <PocStageCanvas
          progressRef={progressRef}
          velocityRef={velocityRef}
          gesture={gesture}
          when={when}
          reducedMotion={reducedMotion}
          assets={{
            // One plate carries both the garden and the couple, so no separate pair layer.
            gardenMantapa: ART.verandaGarden,
            curtainMan: '/art/poc-curtain-man-cutout.webp',
            curtainCloth: '/art/poc-curtain-cloth-cutout.webp',
          }}
        />

        {/* Layer 4: Clouds drifting across the painted sky. Above the scene (which is
            now full-bleed and would otherwise bury them), but masked to the sky band so
            they never cross the treeline onto the terrace. Verandah shot only — over the
            curtain they would read as weather indoors. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-700"
          style={{
            opacity: shot === 1 ? 1 : 0,
            maskImage: 'linear-gradient(to bottom, black 0%, black 28%, transparent 50%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 28%, transparent 50%)',
          }}
        >
          <HalftoneSkyCanvas scrollProgressRef={progressRef} className="opacity-70" />
        </div>

        {/* Soft scrim pooling under the Shot 2 copy: the painted garden is mid-tone and
            busy, so the headline needs its own ground to read against. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-500"
          style={{
            opacity: shot === 1 ? 1 : 0,
            background:
              'radial-gradient(125% 100% at 0% 50%, rgba(2,35,60,0.88) 0%, rgba(2,35,60,0.66) 26%, rgba(2,35,60,0.26) 48%, transparent 68%)',
          }}
        />

        {/* Layer 5: Crisp HTML Typography, PoC Controls & Dock */}
        <div className="pointer-events-auto relative z-20 flex h-full flex-col justify-between">
          {/* Top Bar */}
          <header className="flex items-center justify-between gap-2 border-b border-white/20 px-3 py-3 sm:px-8">
            <div className="flex items-center gap-2 sm:gap-3">
              <Link href={base || '/'} className="no-underline">
                <Wordmark tone="light" className="text-[20px] sm:text-[26px] leading-none" />
              </Link>
              <span className="hidden sm:inline-flex rounded border border-white/30 bg-black/25 px-2 py-0.5 font-mono text-[10px] tracking-[0.14em] text-[#F2DCAB] uppercase">
                PoC · Shot 1→2 ({scrollPct}%)
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => jumpToShot(0)}
                aria-pressed={shot === 0}
                className={cn(
                  'rounded border px-2 py-1 sm:px-2.5 font-mono text-[10px] tracking-[0.08em] uppercase transition-colors',
                  shot === 0 ? 'border-white bg-white text-[#1D1C19] font-bold' : 'border-white/30 bg-black/20 text-white/85'
                )}
              >
                01 Curtain
              </button>
              <button
                type="button"
                onClick={() => jumpToShot(1)}
                aria-pressed={shot === 1}
                className={cn(
                  'rounded border px-2 py-1 sm:px-2.5 font-mono text-[10px] tracking-[0.08em] uppercase transition-colors',
                  shot === 1 ? 'border-white bg-white text-[#1D1C19] font-bold' : 'border-white/30 bg-black/20 text-white/85'
                )}
              >
                02 Verandah
              </button>
              <Link href={(base || '') + '/'} className="rounded border border-white/30 px-2 py-1 sm:px-2.5 font-mono text-[10px] tracking-[0.08em] text-white/85 uppercase no-underline hover:border-white">
                Exit PoC
              </Link>
            </div>
          </header>

          {/* Main Stage Overlay */}
          <main className="relative flex flex-1 items-start pt-4 sm:items-center sm:pt-0 px-5 sm:px-12">
            {/* Shot 1 Copy (Right-aligned over the woven curtain, dissolves into the fabric on scroll) */}
            <section
              aria-hidden={shot !== 0}
              style={shot === 0 ? { opacity: Math.max(0, 1 - scrollPct / 42) } : undefined}
              className={cn(
                'ml-auto max-w-[460px] text-right transition-opacity duration-300',
                shot === 0 ? 'pointer-events-auto' : 'opacity-0 pointer-events-none absolute right-5 sm:right-12'
              )}
            >
              <span className="eyebrow text-[#E6CE9E]">संवद.सि · Conversational Sanskrit</span>
              <h1 className="serif-disp m-0 mt-2 text-[clamp(36px,4.8vw,66px)] leading-[1.03] text-[#FFFAEA] drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]">
                Step into a living Sanskrit conversation.
              </h1>
              <p className="m-0 mt-4 ml-auto max-w-[38ch] text-[15px] leading-relaxed text-white/90 drop-shadow-[0_1px_8px_rgba(0,0,0,0.45)]">
                Draw back the curtain to meet the verandah — where one verb root bends to who is speaking, and the sky shifts with when.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                <span className="font-mono text-[11px] tracking-[0.12em] text-white/80 uppercase">
                  Scroll to draw curtain ↓
                </span>
                <Link href={(base || '') + '/path' + query} className="btn-paper px-5 py-2.5 no-underline">
                  {t('cta.beginZero')} →
                </Link>
              </div>
            </section>

            {/* Shot 2 Copy & Interruptible Gesture HUD */}
            <section
              aria-hidden={shot !== 1}
              className={cn(
                'max-w-[500px] transition-opacity duration-300',
                shot === 1 ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none absolute'
              )}
            >
              <span className="eyebrow text-[#E6CE9E]">संवद.सि · Conversational Sanskrit</span>

              <h1 className="serif-disp hero-t m-0 mt-2 text-[clamp(32px,4.2vw,58px)] leading-[1.03] text-[#FFFAEA] drop-shadow-[0_2px_14px_rgba(0,0,0,0.6)]">
                {t('l.h1')}
              </h1>

              <div className="mt-6 flex flex-col gap-2.5">
                <div className="pl-[64px] sm:pl-[120px]">
                  <CalloutLeader dir="up" line1={line} line2={`${subjectLabel(lang, subj)} · ${t(`when.${when}`)}`} />
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span
                    aria-live="polite"
                    className="inline-flex items-baseline gap-2 text-[clamp(28px,3.8vw,48px)] leading-[1.18] font-bold text-[#FFFAEA]"
                    style={{ fontFamily: heroFont }}
                  >
                    <span>{toScript(words[0], sc)}</span>
                    <span>
                      {stemPart}
                      <span key={`p-${morph}`} className="ending inline-block text-[#FF9A7A]">{endPart}</span>
                    </span>
                  </span>

                  <span aria-hidden className="text-[26px] text-white/45">·</span>

                  <button
                    type="button"
                    onClick={(e) => set({ per: partnerPer }, { x: e.clientX, y: e.clientY })}
                    className="inline-flex items-baseline gap-2 border-0 bg-transparent p-0 text-left text-[clamp(28px,3.8vw,48px)] leading-[1.18] font-bold text-[#FFFAEA]/85 transition-opacity hover:text-[#FFFAEA]"
                    style={{ fontFamily: heroFont }}
                    title={partnerLine}
                  >
                    <span>{toScript(partnerWords[0], sc)}</span>
                    <span>
                      {pStem}
                      <span key={`q-${morph}`} className="ending inline-block text-[#FF9A7A]/90">{pEnd}</span>
                    </span>
                  </button>

                  <Speak
                    text={words.join(' ')}
                    className="border-white/30 bg-black/20 text-white hover:bg-white hover:text-[#1D1C19]"
                  />
                </div>

                <div className="pl-2 sm:pl-[210px]">
                  <CalloutLeader dir="down" line1={partnerLine} line2={`${subjectLabel(lang, partnerSubj)} · click to swap`} />
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10.5px] tracking-[0.08em] text-[#F2DCAB]">
                  {tr && <span className="italic text-white/85">{iast(words.join(' '))}</span>}
                  {tr && <span aria-hidden>·</span>}
                  <span>{toScript(activeWhen.name, sc)}</span>
                  <span aria-hidden>·</span>
                  <span className="text-white/80">{(SKY_CUE[when] || SKY_CUE.lat).label}</span>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href={base + '/path' + query} className="btn-paper px-5 py-3 no-underline">
                  <span>{t('cta.beginZero')}</span>
                  <span aria-hidden>→</span>
                </Link>
                <OmniSearch variant="hero" />
              </div>
            </section>
          </main>

          {/* Bottom Interactive Grammar Dock */}
          <div className="relative z-30 border-t border-white/22 bg-black/26 backdrop-blur-sm">
            <Dock variant="lapis" embedded />
          </div>
        </div>
      </div>
    </div>
  )
}
