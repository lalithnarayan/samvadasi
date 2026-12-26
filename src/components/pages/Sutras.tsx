'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import { useSamvada } from '@/components/samvada/state'
import { HalftoneSkyCanvas } from '@/components/samvada/HalftoneSkyCanvas'
import { MantapaCanvas } from '@/components/samvada/MantapaCanvas'
import { Speak } from '@/components/samvada/Speak'
import { Wordmark } from '@/components/samvada/Wordmark'
import { iast, SCRIPTS, toScript } from '@/lib/grammar'
import { cn } from '@/lib/utils'

type Sutra = {
  n: number
  text: string
  group: string
  beat: number
  it: string
}

const MAHESVARA_SUTRAS: Sutra[] = [
  { n: 1, text: 'अ इ उ ण्', group: 'Simple vowels', beat: 0, it: 'ण्' },
  { n: 2, text: 'ऋ ऌ क्', group: 'Liquid vowels', beat: 0, it: 'क्' },
  { n: 3, text: 'ए ओ ङ्', group: 'Guṇa diphthongs', beat: 0, it: 'ङ्' },
  { n: 4, text: 'ऐ औ च्', group: 'Vṛddhi diphthongs', beat: 0, it: 'च्' },
  { n: 5, text: 'ह य व र ट्', group: 'Semivowels', beat: 1, it: 'ट्' },
  { n: 6, text: 'ल ण्', group: 'Lateral', beat: 1, it: 'ण्' },
  { n: 7, text: 'ञ म ङ ण न म्', group: 'Nasals', beat: 2, it: 'म्' },
  { n: 8, text: 'झ भ ञ्', group: 'Voiced aspirates', beat: 3, it: 'ञ्' },
  { n: 9, text: 'घ ढ ध ष्', group: 'Voiced aspirates', beat: 3, it: 'ष्' },
  { n: 10, text: 'ज ब ग ड द श्', group: 'Voiced stops', beat: 3, it: 'श्' },
  { n: 11, text: 'ख फ छ ठ थ च ट त व्', group: 'Voiceless stops', beat: 4, it: 'व्' },
  { n: 12, text: 'क प य्', group: 'Hard stops', beat: 4, it: 'य्' },
  { n: 13, text: 'श ष स र्', group: 'Sibilants', beat: 4, it: 'र्' },
  { n: 14, text: 'ह ल्', group: 'Aspirate', beat: 4, it: 'ल्' },
]

const PRATYAHARAS = [
  { id: 'अच्', label: 'ac · all vowels', range: [1, 4] as const },
  { id: 'हल्', label: 'hal · all consonants', range: [5, 14] as const },
  { id: 'यण्', label: 'yaṇ · semivowels', range: [5, 6] as const },
  { id: 'शल्', label: 'śal · sibilants + h', range: [13, 14] as const },
]

/** Synthesizes a dry wooden damaru double-tap ("tak-tak") via Web Audio API (zero external audio files). */
function playDamaruTap(ctx: AudioContext) {
  const now = ctx.currentTime
  ;[0, 0.11].forEach((offset, idx) => {
    const t = now + offset
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(idx === 0 ? 290 : 340, t)
    osc.frequency.exponentialRampToValueAtTime(115, t + 0.065)
    gain.gain.setValueAtTime(0.001, t)
    gain.gain.linearRampToValueAtTime(0.18, t + 0.006)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 0.095)
  })
}

export function SutrasClient() {
  const { base, sc, tr, set } = useSamvada()
  const skf = `var(--font-sk-${sc})`

  const trackRef = useRef<HTMLDivElement | null>(null)
  const lenisRef = useRef<Lenis | null>(null)
  const progressRef = useRef(0)
  const velocityRef = useRef(0)
  const audioCtxRef = useRef<AudioContext | null>(null)

  const [chapter, setChapter] = useState<0 | 1 | 2>(0)
  const [scrollPct, setScrollPct] = useState(0)
  const [beat, setBeat] = useState<number>(4)
  const [playing, setPlaying] = useState<boolean>(false)
  const [selected, setSelected] = useState<number>(1)
  const [pratyahara, setPratyahara] = useState<string | null>(null)
  const [pulseKey, setPulseKey] = useState<number>(0)
  const [reducedMotion, setReducedMotion] = useState<boolean>(false)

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

  // Smooth scroll-driven 3-beat camera journey
  useEffect(() => {
    const lenis = reducedMotion ? null : new Lenis({ duration: 1.05, smoothWheel: true })
    lenisRef.current = lenis
    let raf = 0

    const update = (vel = 0) => {
      const el = trackRef.current
      if (!el) return
      const max = Math.max(1, el.offsetHeight - window.innerHeight)
      const raw = Math.max(0, Math.min(1, window.scrollY / max))
      progressRef.current = raw
      velocityRef.current = vel
      setScrollPct(Math.round(raw * 100))
      const next: 0 | 1 | 2 = raw < 0.30 ? 0 : raw < 0.68 ? 1 : 2
      setChapter((prev) => (prev === next ? prev : next))
    }

    const onScroll = () => update(0)
    window.addEventListener('scroll', onScroll, { passive: true })

    if (lenis) {
      lenis.on('scroll', (e: { velocity: number }) => update(e.velocity || 0))
      const loop = (time: number) => {
        lenis.raf(time)
        raf = requestAnimationFrame(loop)
      }
      raf = requestAnimationFrame(loop)
    } else {
      update(0)
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      lenisRef.current = null
      lenis?.destroy()
    }
  }, [reducedMotion])

  const jumpTo = (target: 0 | 1 | 2) => {
    const el = trackRef.current
    if (!el) return
    const max = Math.max(1, el.offsetHeight - window.innerHeight)
    const frac = target === 0 ? 0 : target === 1 ? 0.50 : 0.90
    const y = Math.round(max * frac)
    if (lenisRef.current) {
      lenisRef.current.scrollTo(y)
    } else {
      window.scrollTo({ top: y, behavior: reducedMotion ? 'auto' : 'smooth' })
    }
  }

  const triggerDamaru = useCallback((withSound: boolean) => {
    setPratyahara(null)
    if (withSound && typeof window !== 'undefined') {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (AC) {
        if (!audioCtxRef.current) audioCtxRef.current = new AC()
        if (audioCtxRef.current.state === 'suspended') audioCtxRef.current.resume().catch(() => {})
        playDamaruTap(audioCtxRef.current)
      }
    }
    setPulseKey((k) => k + 1)
    if (reducedMotion) {
      setBeat(4)
      setPlaying(false)
      return
    }
    setBeat(0)
    setPlaying(true)
  }, [reducedMotion])

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setBeat((b) => {
        if (b >= 4) {
          setPlaying(false)
          return 4
        }
        if (audioCtxRef.current && audioCtxRef.current.state === 'running') {
          playDamaruTap(audioCtxRef.current)
        }
        setPulseKey((k) => k + 1)
        return b + 1
      })
    }, 620)
    return () => window.clearInterval(timer)
  }, [playing])

  const activeSutra = MAHESVARA_SUTRAS.find((s) => s.n === selected) ?? MAHESVARA_SUTRAS[0]
  const activePrat = PRATYAHARAS.find((p) => p.id === pratyahara) ?? null

  return (
    <div ref={trackRef} className="relative min-h-[320vh] bg-[#015186] text-[#F7F5F0]">
      {/* Fixed WebGL Painting Stage (unobstructed, full brightness) */}
      <div className="fixed inset-0 overflow-hidden">
        <MantapaCanvas
          progressRef={progressRef}
          velocityRef={velocityRef}
          playing={playing}
          pulseKey={pulseKey}
          reducedMotion={reducedMotion}
        />
        {/* Subtle edge-only vignette for left typography legibility without dimming Shiva/Panini */}
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0"
          style={{
            background:
              'linear-gradient(95deg, rgba(2,28,50,0.68) 0%, rgba(2,28,50,0.20) 36%, rgba(2,28,50,0.0) 65%)',
          }}
        />
        <HalftoneSkyCanvas density={0.35} scrollProgressRef={progressRef} />

        {/* Pear.no-style 1px Architectural Hairline Frame + Corner Stars */}
        <div className="pointer-events-none fixed inset-3 sm:inset-5 border border-white/20">
          <span aria-hidden className="absolute -top-[8px] -left-[5px] text-[11px] text-white/75">✦</span>
          <span aria-hidden className="absolute -top-[8px] -right-[5px] text-[11px] text-white/75">✦</span>
          <span aria-hidden className="absolute -bottom-[8px] -left-[5px] text-[11px] text-white/75">✦</span>
          <span aria-hidden className="absolute -right-[5px] -bottom-[8px] text-[11px] text-white/75">✦</span>
        </div>

        {/* Interactive HTML Overlay */}
        <div className="pointer-events-auto relative z-20 flex h-full flex-col justify-between px-6 py-5 sm:px-10 sm:py-8">
          {/* Top Bar */}
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/18 pb-3">
            <div className="flex items-center gap-3">
              <Link href={base || '/'} className="no-underline">
                <Wordmark tone="light" className="text-[22px] sm:text-[26px] leading-none" />
              </Link>
              <span className="hidden sm:inline-flex font-mono text-[10px] tracking-[0.16em] text-[#F2DCAB] uppercase">
                Māheśvara Sūtrāṇi · {scrollPct}%
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {(
                [
                  [0, '01 Maṇṭapa'],
                  [1, '02 Ḍamaru'],
                  [2, '03 Pāṇini'],
                ] as const
              ).map(([idx, lbl]) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => jumpTo(idx)}
                  aria-pressed={chapter === idx}
                  className={cn(
                    'rounded border px-2 py-1 font-mono text-[10px] tracking-[0.08em] uppercase transition-colors',
                    chapter === idx
                      ? 'border-white bg-white font-bold text-[#1D1C19]'
                      : 'border-white/25 bg-black/25 text-white/85 hover:border-white/60'
                  )}
                >
                  {lbl}
                </button>
              ))}

              <div className="seg bg-black/25">
                {SCRIPTS.map((x) => (
                  <button
                    key={x.id}
                    type="button"
                    onClick={() => set({ sc: x.id })}
                    aria-pressed={sc === x.id}
                    className={cn(
                      'border-r border-white/15 px-2 py-1 text-[11px] last:border-r-0',
                      sc === x.id ? 'bg-[#F2F1ED] font-bold text-[#1D1C19]' : 'text-white/80 hover:text-white'
                    )}
                  >
                    {x.short}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => set({ tr: !tr })}
                aria-pressed={tr}
                className="rounded border border-white/25 bg-black/25 px-2 py-1 font-mono text-[10px] tracking-[0.08em] text-white uppercase hover:border-white"
              >
                {tr ? 'IAST' : 'IAST off'}
              </button>
            </div>
          </header>

          {/* Center Stage: Shifts cleanly across the 3 Pear.no-style Beats */}
          <main className="relative flex flex-1 items-center">
            {/* BEAT 0 (0%..30%): Wide Mantapa Editorial Intro */}
            <section
              aria-hidden={chapter !== 0}
              className={cn(
                'max-w-[440px] transition-opacity duration-500',
                chapter === 0 ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none absolute'
              )}
            >
              <span className="eyebrow text-[#F2DCAB]">01 · The Maṇṭapa</span>
              <h1 className="serif-disp m-0 mt-2 text-[clamp(38px,5vw,68px)] leading-[1.03] text-[#FFFAEA] drop-shadow-[0_2px_14px_rgba(0,0,0,0.5)]">
                Fourteen beats from the ḍamaru.
              </h1>
              <p className="m-0 mt-4 max-w-[38ch] text-[15px] leading-relaxed text-white/90 drop-shadow-[0_1px_10px_rgba(0,0,0,0.5)]">
                Scroll to approach Śiva’s drum and watch all fourteen Māheśvara Sūtras unfold while Pāṇini inscribes them onto palm leaf.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    jumpTo(1)
                    triggerDamaru(true)
                  }}
                  className="btn-paper px-5 py-2.5"
                >
                  Strike Ḍamaru →
                </button>
                <span className="font-mono text-[10.5px] tracking-[0.14em] text-white/80 uppercase">
                  or scroll ↓
                </span>
              </div>
            </section>

            {/* BEAT 1 (30%..68%): Damaru Push-in + Borderless Sutra Constellation + 1px Pratyahara Thread */}
            <section
              aria-hidden={chapter !== 1}
              className={cn(
                'flex w-full flex-col justify-between gap-6 transition-opacity duration-500 lg:flex-row lg:items-center',
                chapter === 1 ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none absolute inset-0'
              )}
            >
              {/* Left Minimal Controls */}
              <div className="max-w-[360px]">
                <span className="eyebrow text-[#F2DCAB]">02 · The Ḍamaru · 5 Beats</span>
                <h2 className="serif-disp m-0 mt-1.5 text-[clamp(30px,3.8vw,48px)] leading-[1.04] text-[#FFFAEA] drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]">
                  {toScript(activeSutra.text, sc)}
                </h2>
                <p className="m-0 mt-1.5 font-mono text-[11px] tracking-[0.08em] text-[#F2DCAB]">
                  Sūtra {activeSutra.n}/14 · {activeSutra.group}
                  {tr ? ` · ${iast(activeSutra.text)}` : ''}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => triggerDamaru(true)}
                    className="btn-paper px-4 py-2 text-[11px]"
                  >
                    {playing ? `Beating (${beat + 1}/5)…` : 'Strike Ḍamaru'}
                  </button>
                  <Speak
                    text={activeSutra.text}
                    className="border-white/35 bg-black/30 text-white hover:bg-white hover:text-[#1D1C19]"
                  />
                </div>

                {/* Pratyahara Thread Toggles */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {PRATYAHARAS.map((p) => {
                    const on = pratyahara === p.id
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPratyahara(on ? null : p.id)}
                        aria-pressed={on}
                        className={cn(
                          'rounded border px-2.5 py-1 text-[11px] backdrop-blur-sm transition-colors',
                          on
                            ? 'border-[#F2DCAB] bg-[#F2DCAB] font-bold text-[#1D1C19]'
                            : 'border-white/30 bg-black/35 text-white/90 hover:border-white'
                        )}
                      >
                        <span style={{ fontFamily: skf }}>{toScript(p.id, sc)}</span>{' '}
                        <span className="opacity-75">· {p.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Right: Borderless Typographic Ribbon with 1px Pratyahara Thread */}
              <div className="relative max-w-[540px] rounded-md bg-black/30 p-4 backdrop-blur-[2px]">
                {/* 1px Golden Thread connecting start & end of active Pratyahara */}
                {activePrat && (
                  <svg
                    aria-hidden
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    preserveAspectRatio="none"
                  >
                    <line
                      x1="12%"
                      y1={`${((activePrat.range[0] - 1) / 14) * 90 + 6}%`}
                      x2="88%"
                      y2={`${((activePrat.range[1] - 1) / 14) * 90 + 6}%`}
                      stroke="#F2DCAB"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                  </svg>
                )}

                <div className="grid grid-cols-2 gap-x-5 gap-y-1.5">
                  {MAHESVARA_SUTRAS.map((s) => {
                    const visible = s.beat <= beat
                    const isSelected = selected === s.n
                    const inPrat = activePrat ? s.n >= activePrat.range[0] && s.n <= activePrat.range[1] : false
                    const dimmed = activePrat ? !inPrat : false
                    const words = s.text.split(' ')
                    const body = words.slice(0, -1).join(' ')
                    const marker = words[words.length - 1]

                    return (
                      <button
                        key={s.n}
                        type="button"
                        onClick={() => setSelected(s.n)}
                        aria-pressed={isSelected}
                        className={cn(
                          'flex items-baseline justify-between gap-2 border-b border-white/12 py-1 text-left transition-all duration-500',
                          visible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0',
                          isSelected && 'border-[#F2DCAB]',
                          inPrat && 'border-[#FF9A7A]',
                          dimmed && 'opacity-30'
                        )}
                      >
                        <span className="font-mono text-[9.5px] text-[#E6CE9E]">
                          {String(s.n).padStart(2, '0')}
                        </span>
                        <span
                          lang="sa"
                          className="flex-1 select-text text-[17px] font-bold text-[#FFFAEA]"
                          style={{ fontFamily: skf }}
                        >
                          {toScript(body, sc)}{' '}
                          <span className="text-[#FF9A7A]">{toScript(marker, sc)}</span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </section>

            {/* BEAT 2 (68%..100%): Panini Writing + Palm-Leaf (Tadapatra) Strip */}
            <section
              aria-hidden={chapter !== 2}
              className={cn(
                'max-w-[520px] transition-opacity duration-500',
                chapter === 2 ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none absolute'
              )}
            >
              <span className="eyebrow text-[#F2DCAB]">03 · Pāṇini · Tāḍapatra</span>
              <h2 className="serif-disp m-0 mt-2 text-[clamp(34px,4.5vw,58px)] leading-[1.03] text-[#FFFAEA] drop-shadow-[0_2px_14px_rgba(0,0,0,0.5)]">
                Inscribed onto palm leaf.
              </h2>
              <p className="m-0 mt-3 max-w-[42ch] text-[15px] leading-relaxed text-white/90 drop-shadow-[0_1px_10px_rgba(0,0,0,0.5)]">
                From these fourteen seeds, Pāṇini derived ~4,000 sūtras — the exact engine behind every verb ending on Samvāda.
              </p>

              {/* Palm-Leaf Strip (Tadapatra) */}
              <div className="mt-5 rounded border border-[#E6CE9E]/45 bg-[#2A1D12]/80 px-4 py-3 backdrop-blur-sm">
                <div className="mb-1.5 flex items-center justify-between font-mono text-[9.5px] tracking-[0.14em] text-[#E6CE9E] uppercase">
                  <span>ताडपत्र · All 14 Sūtras</span>
                  <span>अच् + हल्</span>
                </div>
                <p
                  lang="sa"
                  className="m-0 select-text text-[16px] leading-[1.65] font-semibold text-[#FFF4DC]"
                  style={{ fontFamily: skf }}
                >
                  {MAHESVARA_SUTRAS.map((s) => toScript(s.text, sc)).join(' · ')}
                </p>
                {tr && (
                  <p className="m-0 mt-1.5 select-text font-mono text-[10.5px] italic text-[#E6CE9E]/85">
                    {MAHESVARA_SUTRAS.map((s) => iast(s.text)).join(' · ')}
                  </p>
                )}
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <Link href={(base || '') + '/verbs'} className="btn-paper px-5 py-2.5 no-underline">
                  Open Pāṇinian Verb Kośa →
                </Link>
                <Link
                  href={(base || '') + '/poc'}
                  className="rounded border border-white/35 bg-black/25 px-4 py-2.5 font-mono text-[11px] tracking-[0.1em] text-white uppercase no-underline hover:border-white"
                >
                  Verandah PoC →
                </Link>
              </div>
            </section>
          </main>

          {/* Bottom Hairline Footer */}
          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-white/18 pt-2.5 font-mono text-[10px] tracking-[0.1em] text-white/75 uppercase">
            <span>अ इ उ ण् → ह ल् · 14 Māheśvara Sūtrāṇi</span>
            <Link href={base || '/'} className="text-white/90 underline underline-offset-4">
              Return Home
            </Link>
          </footer>
        </div>
      </div>
    </div>
  )
}
