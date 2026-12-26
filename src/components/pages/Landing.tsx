'use client'
import Link from 'next/link'
import { memo, useEffect, useRef, useState, type RefObject } from 'react'
import { RefreshCw } from 'lucide-react'
import {
  cellFor,
  iast,
  joinWords,
  SCRIPTS,
  splitScript,
  subject,
  toScript,
  WHENS,
  type DhatuLite,
  type Num,
  type PersonId,
  type WhenId,
} from '@/lib/grammar'
import { meaningOf, pick, sentence, subjectLabel, type UIKey } from '@/lib/i18n'
import { ART, heroFallbackSrc, heroPlateKey } from '@/lib/art'
import type { SubhLite } from '@/lib/data'
import { useSamvada } from '@/components/samvada/state'
import { Wordmark } from '@/components/samvada/Wordmark'
import { A11yMenu } from '@/components/samvada/A11y'
import { Dock } from '@/components/samvada/Dock'
import { OmniSearch } from '@/components/samvada/OmniSearch'
import { Speak } from '@/components/samvada/Speak'
import { FOOT_LINKS } from '@/components/samvada/Footer'
import { HalftoneSkyCanvas } from '@/components/samvada/HalftoneSkyCanvas'
import { cn } from '@/lib/utils'

const GO = { base: 'go', third: 'goes', past: 'went', tail: '' }
const SHUFFLE_BASE = ['अहं', 'गृहात्', 'मित्रेण सह', 'उद्यानं', 'गच्छामि']
const ALL_SKIES: WhenId[] = ['lat', 'kta', 'lan', 'lrt', 'lot', 'vidhi']

const SCENES = [
  { id: 'scene-0', n: '01', key: 'rail.promise' as UIKey, p: 0.0 },
  { id: 'scene-1', n: '02', key: 'rail.speak' as UIKey, p: 0.25 },
  { id: 'scene-2', n: '03', key: 'rail.grammar' as UIKey, p: 0.5 },
  { id: 'scene-3', n: '04', key: 'rail.kosa' as UIKey, p: 0.75 },
  { id: 'scene-4', n: '05', key: 'nav.more' as UIKey, p: 0.99 },
] as const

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

/* ══════════════════════════════════════════════════════════════════════════
   LAYER 1 — SKY TONES (Driven ONLY by speech tense `when`; never by language)
   ══════════════════════════════════════════════════════════════════════════ */
const SkyLayer = memo(function SkyLayer({ when }: { when: WhenId }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {ALL_SKIES.map((id) => (
        <div
          key={id}
          className={cn('sky-tone', `sky-${id}`)}
          style={{ opacity: id === when ? 1 : 0 }}
        />
      ))}
    </div>
  )
})

/* ══════════════════════════════════════════════════════════════════════════
   LAYER 2 — CLOUDS & CONSTELLATION (Driven by time & scroll; never by language)
   ══════════════════════════════════════════════════════════════════════════ */
const CloudLayer = memo(function CloudLayer({
  scrollRef,
  constellationRef,
}: {
  scrollRef: RefObject<number>
  constellationRef: RefObject<SVGSVGElement | null>
}) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      <HalftoneSkyCanvas scrollProgressRef={scrollRef} className="opacity-90" />
      {/* Put star-pulse on inner <path> so SVG translate(cx,cy) is never overridden by CSS transform! */}
      <svg
        ref={constellationRef}
        viewBox="0 0 640 360"
        className="pointer-events-none absolute top-[6%] right-0 hidden w-[54%] max-w-[700px] opacity-0 transition-opacity duration-300 lg:block"
      >
        <circle cx="490" cy="70" r="150" fill="none" stroke="rgba(255,250,234,0.14)" strokeDasharray="3 6" />
        <circle cx="490" cy="70" r="240" fill="none" stroke="rgba(255,250,234,0.09)" strokeDasharray="2 7" />
        <polyline
          points="160,110 270,74 375,130 470,62 560,108"
          fill="none"
          stroke="rgba(232,202,140,0.48)"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        <polyline points="375,130 420,210 510,210" fill="none" stroke="rgba(255,250,234,0.24)" strokeWidth="1" />
        {[[160, 110], [270, 74], [375, 130], [470, 62], [560, 108], [420, 210]].map(([cx, cy], i) => (
          <g key={i} transform={`translate(${cx} ${cy})`}>
            <path
              className="star-pulse"
              style={{ animationDelay: `${i * 0.7}s`, transformOrigin: '0px 0px' }}
              d="M0 -8 L1.8 -1.8 L8 0 L1.8 1.8 L0 8 L-1.8 1.8 L-8 0 L-1.8 -1.8 Z"
              fill={i % 2 === 0 ? '#E8CA8C' : '#FFFAEA'}
            />
          </g>
        ))}
      </svg>
    </div>
  )
})

/* ══════════════════════════════════════════════════════════════════════════
   LAYER 3 — RAJA RAVI VARMA ILLUSTRATIONS (Transparent cutouts; never by language)
   Connected camera choreography across Scenes 0 → 4 via GSAP scroll refs.
   ══════════════════════════════════════════════════════════════════════════ */
const IllustrationLayer = memo(function IllustrationLayer({
  per,
  num,
  when,
  plateSrc,
  terraceWrapRef,
  terraceParallaxRef,
  courtyardRef,
  scholarRef,
}: {
  per: PersonId
  num: Num
  when: WhenId
  plateSrc: string
  terraceWrapRef: RefObject<HTMLDivElement | null>
  terraceParallaxRef: RefObject<HTMLDivElement | null>
  courtyardRef: RefObject<HTMLDivElement | null>
  scholarRef: RefObject<HTMLDivElement | null>
}) {
  const isPlural = num > 0
  return (
    <div
      aria-hidden
      data-sky={when}
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
    >
      {/* Shots 1 & 2 — Connected Raja Ravi Varma terrace (transparent cutout so Layers 1 & 2 shine behind) */}
      <div
        ref={terraceWrapRef}
        className="absolute inset-y-0 right-0 hidden w-[50%] items-end justify-end overflow-visible will-change-transform md:flex"
      >
        <div ref={terraceParallaxRef} className="relative flex h-[90%] w-full items-end justify-end will-change-transform">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={plateSrc}
            alt=""
            className="hero-plate h-full w-auto max-w-none object-contain object-right-bottom drop-shadow-[0_18px_48px_rgba(0,0,0,0.34)]"
            style={{ transform: isPlural ? 'scale(1.04)' : per === 'r' ? 'scale(1.01)' : 'scale(1)' }}
          />
        </div>
      </div>

      {/* Shot 3 — Architectural Watercolor Courtyard rising smoothly as Terrace glides off */}
      <div
        ref={courtyardRef}
        className="absolute top-[15%] right-[4vw] hidden w-[min(33vw,420px)] opacity-0 will-change-transform lg:block"
      >
        <div className="relative border border-white/28 bg-[#023459]/45 p-2.5 backdrop-blur-[2px]">
          <span className="star-mark absolute -top-[7px] -left-[7px] text-[13px] text-white/85">✦</span>
          <span className="star-mark absolute -right-[7px] -bottom-[7px] text-[13px] text-white/85">✦</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ART.shot3Courtyard}
            alt=""
            className="hero-plate aspect-square w-full object-cover"
          />
        </div>
      </div>

      {/* Shot 4 — Transparent-sky Raja Ravi Varma Scholar with soft right-edge fade */}
      <div
        ref={scholarRef}
        className="absolute bottom-[56px] left-[calc(5.3%+16px)] hidden w-[min(44vw,560px)] opacity-0 will-change-transform md:block"
        style={{
          maskImage: 'linear-gradient(to right, black 78%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to right, black 78%, transparent 100%)',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={ART.shot4Scholar}
          alt=""
          className="hero-plate h-auto w-full object-contain object-left-bottom drop-shadow-[0_18px_40px_rgba(0,0,0,0.35)]"
        />
      </div>
    </div>
  )
})

/* ══════════════════════════════════════════════════════════════════════════
   MAIN LANDING CLIENT — 4-Layer Stacked Pinned Scroll Stage
   Only Layer 4 subscribes to language (`sc`, `lang`, `t`, `tr`, `query`, `base`).
   ══════════════════════════════════════════════════════════════════════════ */
export function LandingClient({
  gam,
  tiles,
  total,
  featuredCount,
  verse,
}: {
  gam: DhatuLite
  tiles: { root: string; meaning_en: string; artha_sa: string; slug: string }[]
  total: number
  featuredCount: number
  verse?: SubhLite
}) {
  const { per, num, gen, when, sc, tr, subj, morph, set, query, t, lang, base } = useSamvada()
  const [scene, setScene] = useState(0)
  const [order, setOrder] = useState([0, 1, 2, 3, 4])
  const [menuOpen, setMenuOpen] = useState(false)
  const [dlgTone, setDlgTone] = useState<'friend' | 'respect'>('respect')

  // Refs shared directly with Layers 2 & 3 (zero React re-renders during scroll)
  const trackRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef(0)
  const constellationRef = useRef<SVGSVGElement>(null)
  const terraceWrapRef = useRef<HTMLDivElement>(null)
  const terraceParallaxRef = useRef<HTMLDivElement>(null)
  const courtyardRef = useRef<HTMLDivElement>(null)
  const scholarRef = useRef<HTMLDivElement>(null)

  const skf = `var(--font-sk-${sc})`
  const heroFont = sc === 'deva' ? 'var(--font-sk-deva)' : skf
  const cell = cellFor(gam, when, subj)
  const words = joinWords([subj.sk, cell?.form || ''])
  const [stemPart, endPart] = cell ? splitScript(cell.stem, cell.end, sc) : ['', '']
  const line = sentence(lang, subj, when, GO)
  const activeWhen = WHENS.find((w) => w.id === when)!

  const partnerPer: PersonId = per === 'u' ? 'm' : per === 'm' ? 'u' : per === 'r' ? 'p' : 'r'
  const partnerSubj = subject(partnerPer, num, gen)
  const partnerCell = cellFor(gam, when, partnerSubj)
  const partnerWords = joinWords([partnerSubj.sk, partnerCell?.form || ''])
  const [pStem, pEnd] = partnerCell ? splitScript(partnerCell.stem, partnerCell.end, sc) : ['', '']
  const partnerLine = sentence(lang, partnerSubj, when, GO)

  const plateKey = heroPlateKey(per, num)
  const plateSrc = heroFallbackSrc(plateKey)

  // Continuous scroll choreography connecting Layer 2 clouds + Layer 3 Ravi Varma scenes
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const reduced =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.dataset.motion === 'less'

    const smooth01 = (v: number) => {
      const c = Math.max(0, Math.min(1, v))
      return c * c * (3 - 2 * c)
    }

    const applySceneProgress = (p: number) => {
      scrollRef.current = p

      const nextScene = p < 0.19 ? 0 : p < 0.42 ? 1 : p < 0.64 ? 2 : p < 0.85 ? 3 : 4
      setScene((prev) => (prev === nextScene ? prev : nextScene))

      // Shot 1 → Shot 2: Same terrace glides subtly; Shot 2 → 3: exits completely before Courtyard settles
      if (terraceWrapRef.current) {
        const zoomIn = smooth01((p - 0.12) / 0.18)
        const exitOut = smooth01((p - 0.34) / 0.12)
        const scale = 1 + zoomIn * 0.08 - exitOut * 0.04
        const tx = -zoomIn * 1 + exitOut * 65
        const ty = zoomIn * 2
        const op = Math.max(0, 1 - exitOut)
        terraceWrapRef.current.style.transform = `translate3d(${tx.toFixed(2)}%, ${ty.toFixed(2)}%, 0) scale(${scale.toFixed(3)})`
        terraceWrapRef.current.style.opacity = op.toFixed(3)
      }

      // Shot 3 — Courtyard Watercolor glides in cleanly, then leaves before Scholar
      if (courtyardRef.current) {
        const enter = smooth01((p - 0.39) / 0.12)
        const leave = smooth01((p - 0.60) / 0.11)
        const op = enter * (1 - leave)
        const ty = (1 - enter) * 44 - leave * 42
        courtyardRef.current.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${(0.95 + enter * 0.05).toFixed(3)})`
        courtyardRef.current.style.opacity = op.toFixed(3)
      }

      // Shot 4 — Scholar rises under the constellation, then fades completely out for Shot 5 Finale
      if (scholarRef.current) {
        const enter = smooth01((p - 0.61) / 0.12)
        const leave = smooth01((p - 0.82) / 0.11)
        const op = enter * (1 - leave)
        const ty = (1 - enter) * 56 + leave * 36
        scholarRef.current.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`
        scholarRef.current.style.opacity = op.toFixed(3)
      }

      // Constellation in Layer 2 wakes up during Shots 4 & 5
      if (constellationRef.current) {
        const glow = smooth01((p - 0.58) / 0.16)
        constellationRef.current.style.opacity = (glow * 0.88).toFixed(3)
      }
    }

    applySceneProgress(0)

    let cleanup: (() => void) | undefined
    const init = async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ])
      gsap.registerPlugin(ScrollTrigger)

      const st = ScrollTrigger.create({
        trigger: track,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => applySceneProgress(self.progress),
      })

      if (reduced) {
        cleanup = () => st.kill()
        return
      }

      const { default: Lenis } = await import('lenis')
      const lenis = new Lenis({ duration: 1.05, easing: (x) => Math.min(1, 1.001 - Math.pow(2, -10 * x)) })
      const raf = (time: number) => lenis.raf(time * 1000)
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(raf)
      gsap.ticker.lagSmoothing(0)

      let tx = 0
      let ty = 0
      let cx = 0
      let cy = 0
      const onPointer = (e: PointerEvent) => {
        tx = (e.clientX / window.innerWidth - 0.5) * -14
        ty = (e.clientY / window.innerHeight - 0.5) * -9
      }
      const tick = () => {
        cx += (tx - cx) * 0.06
        cy += (ty - cy) * 0.06
        if (terraceParallaxRef.current) {
          terraceParallaxRef.current.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`
        }
      }
      window.addEventListener('pointermove', onPointer, { passive: true })
      gsap.ticker.add(tick)

      cleanup = () => {
        st.kill()
        window.removeEventListener('pointermove', onPointer)
        gsap.ticker.remove(tick)
        gsap.ticker.remove(raf)
        lenis.destroy()
      }
    }

    init()
    return () => { cleanup?.() }
  }, [])

  const scrollToScene = (idx: number) => {
    const track = trackRef.current
    if (!track) return
    const p = SCENES[idx]?.p ?? 0
    const maxScroll = Math.max(0, track.offsetHeight - window.innerHeight)
    window.scrollTo({ top: track.offsetTop + maxScroll * p, behavior: 'smooth' })
  }

  const shuffleWords = () => {
    setOrder((prev) => {
      const next = [...prev]
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[next[i], next[j]] = [next[j], next[i]]
      }
      return next
    })
  }

  const gestureHint =
    num > 0
      ? t('l.gPlural')
      : per === 'u'
        ? t('l.g1')
        : per === 'm'
          ? t('l.g2')
          : per === 'r'
            ? t('l.gResp')
            : t('l.g3')

  const dlgPromptSk = dlgTone === 'friend' ? 'नमस्ते! त्वं कुत्र गच्छसि?' : 'नमस्ते! भवान् कुत्र गच्छति?'
  const dlgReplySk = 'अहं विद्यालयं गच्छामि।'

  const panelClass = (idx: number) =>
    cn(
      'absolute inset-0 flex flex-col justify-center px-5 py-6 transition-all duration-500 ease-out md:pl-[calc(5.3%+40px)] md:pr-[clamp(20px,4vw,52px)]',
      scene === idx
        ? 'pointer-events-auto translate-y-0 opacity-100'
        : 'pointer-events-none translate-y-6 opacity-0'
    )

  return (
    <div ref={trackRef} className="relative h-[520vh] bg-lapis text-[#F7F5F0]">
      {/* Sticky 100dvh 4-Layer Stacked Stage */}
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        {/* LAYER 1: Tense-reactive Sky */}
        <SkyLayer when={when} />

        {/* LAYER 2: Continuous Scroll-Panning Halftone Clouds & Star Constellation */}
        <CloudLayer scrollRef={scrollRef} constellationRef={constellationRef} />

        {/* LAYER 3: Transparent-Sky Raja Ravi Varma Illustrations (connected shots) */}
        <IllustrationLayer
          per={per}
          num={num}
          when={when}
          plateSrc={plateSrc}
          terraceWrapRef={terraceWrapRef}
          terraceParallaxRef={terraceParallaxRef}
          courtyardRef={courtyardRef}
          scholarRef={scholarRef}
        />

        {/* LAYER 4: TEXT, 1px DRAFTING GRID, CTAs & LANGUAGE-REACTIVE UI */}
        <div className="relative z-30 flex h-full flex-col justify-between">
          {/* Persistent 1px left architectural rail (md+) */}
          <aside
            aria-label={t('nav.main')}
            className="pointer-events-auto absolute inset-y-0 left-0 z-40 hidden w-[5.3%] min-w-[56px] flex-col items-center justify-between border-r border-white/22 bg-transparent py-4 md:flex"
          >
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

            <nav aria-label="Chapters" className="flex flex-col items-start gap-4">
              {SCENES.map((ch, idx) => {
                const on = scene === idx
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => scrollToScene(idx)}
                    aria-label={`${ch.n} ${t(ch.key)}`}
                    aria-current={on ? 'step' : undefined}
                    className="group flex flex-col items-center gap-1 text-left"
                  >
                    <span className={cn('block h-px transition-all duration-300', on ? 'w-6 bg-[#FFFAEA]' : 'w-2.5 bg-white/40 group-hover:w-4 group-hover:bg-white/75')} />
                    <span className={cn('font-mono text-[8.5px] tracking-[0.12em] uppercase transition-opacity', on ? 'text-[#FFFAEA] opacity-100' : 'text-white/50 opacity-0 group-hover:opacity-100')}>
                      {ch.n}
                    </span>
                  </button>
                )
              })}
            </nav>

            <div aria-hidden className="relative flex h-12 w-full items-center justify-center">
              <span className="absolute -top-0.5 left-1.5 text-[10px] text-white/45">+</span>
              <span className="absolute -top-0.5 right-1.5 text-[10px] text-white/45">+</span>
              <span className="star-mark star-pulse text-[18px] text-white drop-shadow-[0_0_12px_rgba(255,255,255,0.9)]">✦</span>
              <span className="absolute bottom-0 left-1.5 text-[10px] text-white/45">+</span>
              <span className="absolute right-1.5 bottom-0 text-[10px] text-white/45">+</span>
            </div>
          </aside>

          {/* Persistent Top Masthead (Language toggle updates ONLY Layer 4) */}
          <header className="relative z-30 border-b border-white/22">
            <div className="flex items-center justify-between gap-4 px-4 py-3 md:pl-[calc(5.3%+32px)] md:pr-[clamp(20px,4vw,52px)]">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMenuOpen(true)}
                  aria-label={t('nav.more')}
                  aria-expanded={menuOpen}
                  className="grid size-9 shrink-0 grid-cols-2 place-items-center gap-1 rounded-[4px] border border-white/25 bg-black/15 p-2 md:hidden"
                >
                  <span className="size-1.5 bg-white" />
                  <span className="size-1.5 bg-white" />
                  <span className="size-1.5 bg-white" />
                  <span className="size-1.5 bg-[#F07A57]" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToScene(0)}
                  className="flex flex-col border-0 bg-transparent p-0 text-left leading-none"
                >
                  <Wordmark tone="light" className="text-[26px] leading-[1.12]" />
                  <span className="font-mono text-[9px] tracking-[0.18em] text-white/60 uppercase">samvada.si</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <div role="group" aria-label={t('nav.script')} className="hidden overflow-hidden rounded-[4px] border border-white/25 bg-black/15 sm:flex">
                  {SCRIPTS.map((x) => (
                    <button
                      key={x.id}
                      onClick={() => set({ sc: x.id })}
                      aria-pressed={sc === x.id}
                      className={cn(
                        'min-h-9 min-w-9 border-r border-white/15 px-2 text-[13px] last:border-r-0 transition-colors',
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
                  className="hidden min-h-9 rounded-[4px] border border-white/25 bg-black/15 px-2.5 font-mono text-[10px] tracking-[0.1em] text-white/85 uppercase transition-colors hover:border-white sm:inline-flex sm:items-center"
                >
                  {tr ? 'IAST' : 'IAST off'}
                </button>
                <div className="hidden sm:block [&>div>button]:min-h-9 [&>div>button]:min-w-9 [&>div>button]:rounded-[4px]">
                  <A11yMenu />
                </div>
                <Link
                  href={base + '/learn' + query}
                  className="hidden min-h-9 items-center rounded-[4px] border border-white/25 bg-black/15 px-2.5 font-mono text-[10px] tracking-[0.1em] text-white/85 uppercase no-underline transition-colors hover:border-white md:inline-flex"
                >
                  All 119
                </Link>
                <Link
                  href={base + '/' + query}
                  className="hidden min-h-9 items-center rounded-[4px] border border-white/20 bg-black/15 px-2.5 font-mono text-[10px] tracking-[0.1em] text-white/75 uppercase no-underline transition-colors hover:border-white hover:text-white lg:inline-flex"
                >
                  Story view
                </Link>
                <Link href={base + '/path' + query} className="btn-press px-4 py-2.5 no-underline">
                  <span>{t('cta.startSpeaking')}</span>
                  <span aria-hidden>→</span>
                </Link>
              </div>
            </div>
          </header>

          {/* Active Scene Stage Container */}
          <main id="main" tabIndex={-1} className="relative flex-1 overflow-hidden outline-none">
            {/* ── SCENE 0: HERO TERRACE (Bulletproof CSS entrance!) ── */}
            <section aria-hidden={scene !== 0} className={panelClass(0)}>
              <div className="max-w-[650px]">
                <h1 className="serif-disp hero-t m-0 text-[clamp(42px,5.5vw,82px)] leading-[1.02] text-[#FFFAEA]">
                  <span className="block overflow-hidden pb-1">
                    <span className="hero-enter-line block">{t('l.h1')}</span>
                  </span>
                </h1>

                <div className="hero-enter-fade mt-6 flex flex-col gap-2.5">
                  <div className="pl-[64px] sm:pl-[120px]">
                    <CalloutLeader dir="up" line1={line} line2={`${subjectLabel(lang, subj)} · ${t(`when.${when}`)}`} />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <span
                      aria-live="polite"
                      className="inline-flex items-baseline gap-2 text-[clamp(30px,4.2vw,54px)] leading-[1.18] font-bold text-[#FFFAEA]"
                      style={{ fontFamily: heroFont }}
                    >
                      <span>{toScript(words[0], sc)}</span>
                      <span>
                        {stemPart}
                        <span key={`p-${morph}`} className="ending inline-block text-[#FF9A7A]">{endPart}</span>
                      </span>
                    </span>

                    <span aria-hidden className="text-[28px] text-white/45">·</span>

                    <button
                      type="button"
                      onClick={(e) => set({ per: partnerPer }, { x: e.clientX, y: e.clientY })}
                      className="inline-flex items-baseline gap-2 border-0 bg-transparent p-0 text-left text-[clamp(30px,4.2vw,54px)] leading-[1.18] font-bold text-[#FFFAEA]/85 transition-opacity hover:text-[#FFFAEA]"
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
                    <span className="text-white/80">{gestureHint}</span>
                  </div>
                </div>

                <div className="hero-enter-fade mt-7 flex flex-wrap items-center gap-3">
                  <Link href={base + '/path' + query} className="btn-paper px-5 py-3 no-underline">
                    <span>{t('cta.beginZero')}</span>
                    <span aria-hidden>→</span>
                  </Link>
                  <OmniSearch variant="hero" />
                </div>
              </div>
            </section>

            {/* ── SCENE 1: ZERO-TO-HERO SPEAKING + LIVE DIALOGUE ────── */}
            <section aria-hidden={scene !== 1} className={panelClass(1)}>
              <div className="max-w-[500px]">
                <span className="eyebrow text-[#E6CE9E]">02 / {t('tab.speak')}</span>
                <h2 className="serif-disp m-0 mt-2.5 text-[clamp(34px,4.2vw,56px)] leading-[1.03] text-[#FFFAEA]">
                  {t('l.speakH')}
                </h2>

                <div className="glass relative mt-6 p-5">
                  <span aria-hidden className="star-mark absolute -top-[7px] -left-[7px] text-[12px] text-white/80">✦</span>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/18 pb-3">
                    <span className="font-mono text-[10px] tracking-[0.16em] text-[#E6CE9E] uppercase">{t('l.dlgLabel')}</span>
                    <div className="seg bg-black/20">
                      <button
                        type="button"
                        onClick={() => setDlgTone('friend')}
                        aria-pressed={dlgTone === 'friend'}
                        className={cn(
                          'border-r border-white/15 px-2.5 py-1 font-mono text-[10px] tracking-[0.08em] uppercase',
                          dlgTone === 'friend' ? 'bg-[#F2F1ED] font-bold text-[#1D1C19]' : 'text-white/75'
                        )}
                      >
                        {t('l.dlgFriend')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDlgTone('respect')}
                        aria-pressed={dlgTone === 'respect'}
                        className={cn(
                          'px-2.5 py-1 font-mono text-[10px] tracking-[0.08em] uppercase',
                          dlgTone === 'respect' ? 'bg-[#F2F1ED] font-bold text-[#1D1C19]' : 'text-white/75'
                        )}
                      >
                        {t('l.dlgRespect')}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-start justify-between gap-3 border-b border-white/14 py-3.5">
                    <div>
                      <p lang="sa" className="m-0 text-[23px] leading-[1.35] font-bold text-[#FFFAEA]" style={{ fontFamily: skf }}>
                        {toScript(dlgTone === 'friend' ? 'नमस्ते! त्वं कुत्र गच्छ' : 'नमस्ते! भवान् कुत्र गच्छ', sc)}
                        <span key={dlgTone} className="ending inline-block text-[#FF9A7A]">
                          {toScript(dlgTone === 'friend' ? 'सि' : 'ति', sc)}
                        </span>?
                      </p>
                      <p className="m-0 font-serif text-[16px] italic text-white/85">
                        “{dlgTone === 'friend' ? t('l.dlgQ1') : t('l.dlgQ2')}”
                      </p>
                    </div>
                    <Speak text={dlgPromptSk} className="border-white/30 bg-black/20 text-white hover:bg-white hover:text-[#1D1C19]" />
                  </div>

                  <div className="flex items-start justify-between gap-3 pt-3.5">
                    <div>
                      <p lang="sa" className="m-0 text-[23px] leading-[1.35] font-bold text-[#FFFAEA]" style={{ fontFamily: skf }}>
                        {toScript('अहं विद्यालयं गच्छा', sc)}
                        <span className="text-[#B5E0FF]">{toScript('मि', sc)}</span>
                        {toScript('।', sc)}
                      </p>
                      <p className="m-0 font-serif text-[16px] italic text-white/85">“{t('l.dlgA')}”</p>
                    </div>
                    <Speak text={dlgReplySk} className="border-white/30 bg-black/20 text-white hover:bg-white hover:text-[#1D1C19]" />
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  <Link href={base + '/script' + query} className="btn-paper px-4 py-2.5 no-underline">{t('nav.script2')} →</Link>
                  <Link href={base + '/path' + query} className="inline-flex items-center gap-2 rounded-[4px] border border-white/35 px-4 py-2.5 font-mono text-[11px] font-semibold tracking-[0.12em] text-white uppercase no-underline hover:border-white hover:bg-white/10">{t('nav.path')} →</Link>
                  <Link href={base + '/today' + query} className="inline-flex items-center gap-2 rounded-[4px] border border-white/35 px-4 py-2.5 font-mono text-[11px] font-semibold tracking-[0.12em] text-white uppercase no-underline hover:border-white hover:bg-white/10">{t('nav.today')} →</Link>
                </div>
              </div>
            </section>

            {/* ── SCENE 2: VISUAL GRAMMAR & FOUR SCRIPTS ────────────── */}
            <section aria-hidden={scene !== 2} className={panelClass(2)}>
              <div className="max-w-[600px]">
                <span className="eyebrow text-[#E6CE9E]">03 / {t('tab.grammar')}</span>
                <h2 className="serif-disp m-0 mt-2.5 text-[clamp(36px,4.6vw,64px)] leading-[1.03] text-[#FFFAEA]">
                  {t('l.gramH')}
                </h2>
                <p className="m-0 mt-3 max-w-[50ch] text-[15px] leading-relaxed text-white/85">
                  {t('l.gramP')}
                </p>

                {/* Interactive Kāraka Free Word-Order Strip (1st person matching caption!) */}
                <div className="mt-5 border-y border-white/22 py-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {order.map((idx) => (
                      <span
                        key={idx}
                        className="rounded-[4px] border border-white/25 bg-black/20 px-3 py-1 text-[19px] font-bold text-[#FFFAEA]"
                        style={{ fontFamily: skf }}
                      >
                        {toScript(SHUFFLE_BASE[idx], sc)}
                      </span>
                    ))}
                    <button type="button" onClick={shuffleWords} className="btn-paper ml-auto px-3 py-2">
                      <span>{t('l.shuffle')}</span>
                      <RefreshCw aria-hidden className="size-3.5" />
                    </button>
                  </div>
                  <p className="m-0 mt-2 font-mono text-[10.5px] tracking-[0.06em] text-white/75">{t('l.shuffleNote')}</p>
                </div>

                {/* Four Living Scripts + Daily Verse */}
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="glass p-3.5 text-center">
                    <p className="m-0 flex flex-wrap justify-center gap-x-2 gap-y-1 text-[16px] font-bold text-[#FFFAEA]">
                      <span style={{ fontFamily: 'var(--font-sk-deva)' }}>संवदसि</span>
                      <span className="text-white/35">·</span>
                      <span style={{ fontFamily: 'var(--font-sk-telu)' }}>సంవదసి</span>
                      <span className="text-white/35">·</span>
                      <span style={{ fontFamily: 'var(--font-sk-knda)' }}>ಸಂವದಸಿ</span>
                      <span className="text-white/35">·</span>
                      <span style={{ fontFamily: 'var(--font-sk-taml)' }}>ஸம்வதஸி</span>
                    </p>
                    <p className="m-0 mt-1 font-mono text-[9.5px] tracking-[0.12em] text-[#E6CE9E] uppercase">{t('l.sCol2k')}</p>
                  </div>
                  {verse && (
                    <div className="glass flex items-center justify-between gap-2 p-3.5" title={verse.text}>
                      <div className="min-w-0">
                        <p className="m-0 line-clamp-2 text-[14.5px] leading-snug font-semibold text-[#FFFAEA]" style={{ fontFamily: skf }}>
                          {toScript(verse.text.split('\n')[0], sc)}
                        </p>
                        <p className="m-0 mt-0.5 line-clamp-1 text-[11.5px] text-white/75">{pick(lang, verse.meaning)}</p>
                      </div>
                      <Speak text={verse.text} className="border-white/30 bg-black/20 text-white" />
                    </div>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <Link href={base + '/build' + query} className="btn-paper px-5 py-2.5 no-underline">{t('nav.build')} →</Link>
                  <Link href={base + '/subhashitas' + query} className="inline-flex items-center gap-2 rounded-[4px] border border-white/35 px-4 py-2.5 font-mono text-[11px] font-semibold tracking-[0.12em] text-white uppercase no-underline hover:border-white hover:bg-white/10">{t('nav.subh')} →</Link>
                </div>
              </div>
            </section>

            {/* ── SCENE 3: PĀṆINIAN KOŚA & SŪTRAS (Right of Scholar) ─── */}
            <section aria-hidden={scene !== 3} className={panelClass(3)}>
              <div className="ml-auto flex w-full max-w-[600px] flex-col gap-5">
                <span className="eyebrow text-[#E6CE9E]">04 / {t('tab.kosa')}</span>
                <h2 className="serif-disp m-0 text-[clamp(36px,4.6vw,64px)] leading-[1.03] text-[#FFFAEA]">
                  {t('l.kosaH')}
                </h2>
                <p className="m-0 max-w-[52ch] text-[15px] leading-relaxed text-white/85">
                  {t('l.kosaP')}
                </p>

                <dl className="m-0 grid border-t border-white/25 sm:grid-cols-2">
                  {[
                    [total.toLocaleString('en-IN'), t('l.statDhatu')],
                    ['~258,000', t('l.statForms')],
                    ['10 × 2', t('l.statLakara')],
                    ['170', t('l.statVerses')],
                  ].map(([numTxt, lbl]) => (
                    <div key={lbl} className="border-b border-white/22 py-3 sm:odd:border-r sm:odd:pr-5 sm:even:pl-5">
                      <dt className="serif-disp text-[34px] leading-none text-[#FFFAEA]">{numTxt}</dt>
                      <dd className="m-0 mt-1 font-mono text-[10px] tracking-[0.14em] text-white/75 uppercase">{lbl}</dd>
                    </div>
                  ))}
                </dl>

                <div className="flex flex-wrap gap-1.5">
                  {tiles.slice(0, 10).map((v) => (
                    <Link
                      key={v.slug}
                      href={base + `/verb/${v.slug}${query}`}
                      className="tile inline-flex items-baseline gap-1.5 rounded-[4px] border border-white/25 bg-black/15 px-2.5 py-1 text-white no-underline"
                    >
                      <span className="text-[16px] font-bold" style={{ fontFamily: skf }}>{toScript(v.root, sc)}</span>
                      <span className="text-[11px] text-white/75">{meaningOf(v, lang, sc).main}</span>
                    </Link>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link href={base + '/verbs' + query} className="btn-paper px-5 py-2.5 no-underline">{t('l.seeEveryday', { n: featuredCount })}</Link>
                  <Link href={base + '/nouns' + query} className="inline-flex items-center gap-2 rounded-[4px] border border-white/35 px-4 py-2.5 font-mono text-[11px] font-medium tracking-[0.14em] text-white uppercase no-underline hover:border-white hover:bg-white/10">{t('nav.nouns')} →</Link>
                </div>
              </div>
            </section>

            {/* ── SCENE 4: FRAMED FINALE / FOOTER ───────────────────── */}
            <section aria-hidden={scene !== 4} className={panelClass(4)}>
              <div className="glass relative mx-auto w-full max-w-[920px] p-7 sm:p-10">
                <span aria-hidden className="star-mark absolute -top-[7px] -left-[7px] text-[13px] text-white/85">✦</span>
                <span aria-hidden className="star-mark absolute -top-[7px] -right-[7px] text-[13px] text-white/85">✦</span>
                <span aria-hidden className="star-mark absolute -bottom-[7px] -left-[7px] text-[13px] text-white/85">✦</span>
                <span aria-hidden className="star-mark absolute -right-[7px] -bottom-[7px] text-[13px] text-white/85">✦</span>

                <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/18 pb-7">
                  <Wordmark tone="light" className="text-[clamp(44px,7.5vw,88px)] leading-[1.05]" />
                  <div className="flex flex-wrap gap-3">
                    <Link href={base + '/path' + query} className="btn-paper px-5 py-3 no-underline">{t('cta.beginZero')} →</Link>
                    <Link href={base + '/verbs' + query} className="inline-flex items-center gap-2 rounded-[4px] border border-white/35 px-5 py-3 font-mono text-[11px] font-medium tracking-[0.14em] text-white uppercase no-underline hover:border-white hover:bg-white/10">{t('cta.openKosa')} →</Link>
                  </div>
                </div>

                <nav aria-label={t('nav.more')} className="flex flex-wrap gap-x-5 gap-y-2 pt-5 text-[13.5px] font-medium text-white/85">
                  {FOOT_LINKS.map((l) => (
                    <Link key={l.href} href={base + l.href + query} className="underline-offset-4 hover:text-white hover:underline">
                      {t(l.label)}
                    </Link>
                  ))}
                  <a href="https://github.com/lalithnarayan/samvadasi" className="underline-offset-4 hover:text-white hover:underline">GitHub</a>
                </nav>

                <div className="mt-5 flex flex-wrap gap-x-6 gap-y-1.5 border-t border-white/14 pt-4 font-mono text-[10.5px] tracking-[0.06em] text-white/65">
                  <span>{t('f.means')}</span>
                  <span>{t('f.va')} <a className="text-white/90 underline underline-offset-2" href="https://github.com/ambuda-org/vidyut">Vidyut</a> {t('f.vb')}</span>
                  <span>{t('f.oss')}</span>
                </div>
              </div>
            </section>
          </main>

          {/* Bottom 1px Hairline + Embedded Reactive WHO / GENDER / NUMBER / WHEN Bar */}
          <div className="relative z-30 border-t border-white/22 bg-black/26 backdrop-blur-sm">
            <div className="md:pl-[5.3%]">
              <Dock variant="lapis" embedded />
            </div>
          </div>
        </div>
      </div>

      {/* Full-viewport frosted lapis chapter menu overlay */}
      {menuOpen && (
        <div role="dialog" aria-modal="true" aria-label={t('nav.main')} className="nvs-overlay fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto text-[#F7F5F0]">
          <div className="wrap flex items-center justify-between border-b border-white/20 py-4">
            <Wordmark tone="light" className="text-[30px] leading-[1.15]" />
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="rounded-[4px] border border-white/35 px-4 py-2 font-mono text-[11px] tracking-[0.14em] text-white uppercase hover:border-white"
            >
              Close ×
            </button>
          </div>
          <div className="wrap grid flex-1 items-center gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { k: 'tab.speak' as UIKey, links: [['/today', 'nav.today'], ['/path', 'nav.path'], ['/script', 'nav.script2'], ['/greetings', 'nav.greetings'], ['/practice', 'nav.practice']] as const },
              { k: 'tab.grammar' as UIKey, links: [['/build', 'nav.build'], ['/phrases', 'nav.phrases']] as const },
              { k: 'tab.read' as UIKey, links: [['/subhashitas', 'nav.subh'], ['/packs', 'nav.packs'], ['/words', 'nav.words']] as const },
              { k: 'tab.kosa' as UIKey, links: [['/verbs', 'nav.verbs'], ['/nouns', 'nav.nouns'], ['/verb/01.1137', 'nav.oneVerb']] as const },
            ].map((col, idx) => (
              <div key={col.k} className="flex flex-col gap-3 border-l border-white/20 pl-5">
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#C8A86B] uppercase">0{idx + 1} · {t(col.k)}</span>
                <ul className="m-0 flex list-none flex-col gap-2 p-0">
                  {col.links.map(([href, label]) => (
                    <li key={href}>
                      <Link
                        href={base + href + query}
                        onClick={() => setMenuOpen(false)}
                        className="serif-disp block text-[30px] leading-[1.15] text-white/90 no-underline hover:text-[#F08563]"
                      >
                        {t(label as UIKey)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="wrap flex items-center justify-between border-t border-white/20 py-4 font-mono text-[11px] tracking-[0.14em] text-white/70 uppercase">
            <span>samvada.si · MIT Open Source</span>
            <Link href={base + '/support' + query} onClick={() => setMenuOpen(false)} className="text-white hover:underline">{t('nav.support')}</Link>
          </div>
        </div>
      )}
    </div>
  )
}
