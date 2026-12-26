'use client'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { iast, SCRIPTS, splitScript, toScript, type DhatuLite, type Gender, type Num } from '@/lib/grammar'
import { Wordmark } from '@/components/samvada/Wordmark'
import { useSamvada } from '@/components/samvada/state'
import { cn } from '@/lib/utils'
import { StoryFrameCanvas } from '@/components/story/StoryCanvas'
import { StoryFooter } from '@/components/story/StoryFooter'
import { StorySpeak } from '@/components/story/StorySpeak'

const StoryBelowSection = dynamic(
  () => import('@/components/story/StoryBelowSection').then((m) => m.StoryBelowSection),
)
const DamaruStreamCanvas = dynamic(
  () => import('@/components/story/StoryCanvas').then((m) => m.DamaruStreamCanvas),
  { ssr: false },
)
import {
  ACTION_TO_VERB,
  actionClipSpec,
  adjectiveLine,
  COUPLE1_ACTIONS,
  COUPLE1_ADJS,
  COUPLE2_ITEMS,
  MAHESHVARA_SUTRAS,
  pairedStoryLine,
  praiseLine,
  resolveActiveVideo,
  scrollActionAt,
  scrollCouple2At,
  scrollGenderAt,
  storyLine,
  type Couple1Action,
  type Couple1AdjKey,
  type Couple2Pick,
  type StoryPerson,
  type StoryVerbKey,
  type StoryWhen,
} from '@/components/story/storyData'
import { STORY_COPY } from '@/components/story/storyI18n'

export type StoryVerbs = Record<StoryVerbKey, DhatuLite | null>

const clamp01 = (v: number) => Math.max(0, Math.min(1, v))

export function StoryLanding({ verbs }: { verbs: StoryVerbs }) {
  const { sc, tr, set, query, base, lang, t } = useSamvada()
  const copy = STORY_COPY[lang]
  const trackRef = useRef<HTMLDivElement | null>(null)
  const [p, setP] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [topHydrated, setTopHydrated] = useState(false)
  const [topReady, setTopReady] = useState(false)
  const wheelTargetRef = useRef(0)
  const wheelCurrentRef = useRef(0)
  const wheelActiveRef = useRef(false)

  // Story footer state (Steps 5-7)
  const [sPer, setSPer] = useState<StoryPerson>('u')
  const [sNum, setSNum] = useState<Num>(0)
  const [sGen, setSGen] = useState<Gender>('f')
  const [sWhen, setSWhen] = useState<StoryWhen>('lat')
  const [khadOverridden, setKhadOverridden] = useState(false)
  const [activeAction, setActiveAction] = useState<Couple1Action | null>(null)
  const [couple1Adj, setCouple1Adj] = useState<Couple1AdjKey | null>(null)
  const [clipPlayP, setClipPlayP] = useState<number>(0)
  const [neutralRest, setNeutralRest] = useState(false)
  const isProgrammaticScrollRef = useRef(false)
  const programmaticTimerRef = useRef(0)

  // Clean instant cut between scenes (zero angle-blink flicker)

  // Step 7: second couple verb / adjective selection (null = follows scroll)
  const [couple2Pick, setCouple2Pick] = useState<Couple2Pick | null>(null)

  // Step 8: Maheshvara sutras drum reveal
  const [sutraCount, setSutraCount] = useState(0)
  const [drumPlaying, setDrumPlaying] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncMotion = () => setReducedMotion(mq.matches || document.documentElement.dataset.motion === 'less')
    syncMotion()
    mq.addEventListener('change', syncMotion)
    const syncSize = () => setIsMobile(window.innerWidth < 768)
    syncSize()
    window.addEventListener('resize', syncSize, { passive: true })
    return () => {
      mq.removeEventListener('change', syncMotion)
      window.removeEventListener('resize', syncSize)
    }
  }, [])

  // Hydrate top-loop frames only on real user interaction (keeps LCP clean and stops passive crawlers from pulling frames)
  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.webdriver) return
    const hydrate = () => setTopHydrated(true)
    window.addEventListener('scroll', hydrate, { once: true, passive: true })
    window.addEventListener('wheel', hydrate, { once: true, passive: true })
    window.addEventListener('pointerdown', hydrate, { once: true, passive: true })
    window.addEventListener('keydown', hydrate, { once: true, passive: true })
    window.addEventListener('touchstart', hydrate, { once: true, passive: true })
    return () => {
      window.removeEventListener('scroll', hydrate)
      window.removeEventListener('wheel', hydrate)
      window.removeEventListener('pointerdown', hydrate)
      window.removeEventListener('keydown', hydrate)
      window.removeEventListener('touchstart', hydrate)
    }
  }, [])

  // pear.no-style wheel-lerped smooth scroll (0.085 ease) + manual-scroll unlock
  useEffect(() => {
    let raf = 0
    let wheelRaf = 0
    wheelCurrentRef.current = window.scrollY
    wheelTargetRef.current = window.scrollY

    const unlockIfManual = () => {
      if (!isProgrammaticScrollRef.current) {
        setActiveAction(null)
        setCouple1Adj(null)
        setNeutralRest(false)
        setCouple2Pick(null)
      }
    }

    const stepWheel = () => {
      const diff = wheelTargetRef.current - wheelCurrentRef.current
      if (Math.abs(diff) < 0.4) {
        wheelCurrentRef.current = wheelTargetRef.current
        window.scrollTo(0, wheelCurrentRef.current)
        wheelActiveRef.current = false
        wheelRaf = 0
        return
      }
      wheelCurrentRef.current += diff * 0.085
      window.scrollTo(0, wheelCurrentRef.current)
      wheelRaf = window.requestAnimationFrame(stepWheel)
    }

    const onWheel = (e: WheelEvent) => {
      unlockIfManual()
      if (reducedMotion || e.ctrlKey || e.metaKey) return
      e.preventDefault()
      setTopHydrated(true)
      const maxDoc = document.documentElement.scrollHeight - window.innerHeight
      if (!wheelActiveRef.current) {
        wheelCurrentRef.current = window.scrollY
        wheelTargetRef.current = window.scrollY
      }
      wheelTargetRef.current = Math.max(0, Math.min(maxDoc, wheelTargetRef.current + e.deltaY))
      if (!wheelActiveRef.current) {
        wheelActiveRef.current = true
        wheelRaf = window.requestAnimationFrame(stepWheel)
      }
    }

    const onScroll = () => {
      if (!wheelActiveRef.current) {
        wheelCurrentRef.current = window.scrollY
        wheelTargetRef.current = window.scrollY
      }
      if (raf) return
      raf = window.requestAnimationFrame(() => {
        raf = 0
        const el = trackRef.current
        if (!el) return
        const rect = el.getBoundingClientRect()
        const maxScroll = el.offsetHeight - window.innerHeight
        if (maxScroll <= 0) return
        setP(clamp01(-rect.top / maxScroll))
      })
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', unlockIfManual, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', unlockIfManual)
      window.removeEventListener('resize', onScroll)
      if (raf) window.cancelAnimationFrame(raf)
      if (wheelRaf) window.cancelAnimationFrame(wheelRaf)
    }
  }, [reducedMotion])

  // Gentle 5s loop for top-loop, front-loop-1, blue-loop, and pavillion
  const [loopP, setLoopP] = useState(0)
  useEffect(() => {
    if (reducedMotion) return
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      setLoopP(((now - start) % 5000) / 5000)
      raf = window.requestAnimationFrame(tick)
    }
    raf = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(raf)
  }, [reducedMotion])

  // 14 Maheshvara sutras timer (~10s total = ~700ms per sutra)
  useEffect(() => {
    if (!drumPlaying || sutraCount >= MAHESHVARA_SUTRAS.length) return
    const t = window.setTimeout(() => {
      setSutraCount((c) => {
        const next = c + 1
        if (next >= MAHESHVARA_SUTRAS.length) setDrumPlaying(false)
        return next
      })
    }, 700)
    return () => window.clearTimeout(t)
  }, [drumPlaying, sutraCount])

  const startDrum = () => {
    if (sutraCount >= MAHESHVARA_SUTRAS.length) {
      setSutraCount(1)
      setDrumPlaying(true)
      return
    }
    setSutraCount((c) => Math.max(1, c))
    setDrumPlaying(true)
  }

  // Play a Couple 1 verb clip synced to time (past=end, present=play->breathe, future=start)
  useEffect(() => {
    if (!activeAction || sWhen !== 'lat' || reducedMotion) return
    let raf = 0
    let restTimer = 0
    const start = performance.now()
    const duration = activeAction === 'talk' || activeAction === 'look' ? 2000 : 2200
    const tick = (now: number) => {
      const t = clamp01((now - start) / duration)
      setClipPlayP(t)
      if (t < 1) {
        raf = window.requestAnimationFrame(tick)
      } else {
        restTimer = window.setTimeout(() => setNeutralRest(true), 250)
      }
    }
    raf = window.requestAnimationFrame(tick)
    return () => {
      window.cancelAnimationFrame(raf)
      if (restTimer) window.clearTimeout(restTimer)
    }
  }, [activeAction, sWhen, sGen, sPer, reducedMotion])

  const scrollToProgress = (targetP: number) => {
    const el = trackRef.current
    if (!el) return
    const maxScroll = el.offsetHeight - window.innerHeight
    const top = el.offsetTop + maxScroll * targetP
    wheelActiveRef.current = false
    wheelTargetRef.current = top
    wheelCurrentRef.current = top
    isProgrammaticScrollRef.current = true
    if (programmaticTimerRef.current) window.clearTimeout(programmaticTimerRef.current)
    programmaticTimerRef.current = window.setTimeout(() => {
      isProgrammaticScrollRef.current = false
    }, 900)
    setKhadOverridden(false)
    window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' })
  }

  const triggerCouple1Action = (action: Couple1Action) => {
    setCouple1Adj(null)
    const nextPer: StoryPerson = action === 'catch' || action === 'throw' ? 'p' : sPer
    const nextGen: Gender = action === 'catch' || action === 'throw' ? 'f' : sGen
    if (action === 'catch' || action === 'throw') {
      setSPer('p')
      setSGen('f')
      setSNum(0)
    } else if (action === 'eat' || action === 'give' || action === 'talk' || action === 'look') {
      setSPer('p')
      setSNum(0)
    }
    const spec = actionClipSpec(action, action === 'catch' || action === 'throw' ? nextPer : 'p', nextGen)
    setNeutralRest(false)
    setClipPlayP(sWhen === 'lan' ? 1 : 0)
    setActiveAction(action)
    scrollToProgress(spec.targetP)
  }

  const pickCouple1Adj = (adj: Couple1AdjKey) => {
    setActiveAction(null)
    setCouple1Adj(adj)
    if (adj === 'ripe' || adj === 'sweet') {
      setSPer('p')
    }
  }

  const footerVisible = p >= 0.14 && p < 0.80
  const inCoupleOne = p >= 0.14 && p < 0.61
  const inCoupleTwo = p >= 0.69 && p < 0.80

  const scrollCouple1Action = scrollActionAt(p)
  const currentCouple1Action = activeAction ?? scrollCouple1Action
  const activeCouple1Verb = ACTION_TO_VERB[currentCouple1Action]

  const activeCouple2Id = couple2Pick ?? scrollCouple2At(p)
  const activeCouple2Item = COUPLE2_ITEMS.find((x) => x.id === activeCouple2Id) ?? COUPLE2_ITEMS[0]

  const pickCouple = (item: (typeof COUPLE2_ITEMS)[number]) => {
    setCouple2Pick(item.id)
    setSPer(item.defaultPer)
    setSNum(item.defaultNum)
    setSGen(item.defaultGen)
  }

  const handleFooterChange = (patch: Partial<{ per: StoryPerson; num: Num; gen: Gender; when: StoryWhen }>) => {
    if (patch.per !== undefined) setSPer(patch.per)
    if (patch.num !== undefined) setSNum(patch.num)
    if (patch.gen !== undefined) setSGen(patch.gen)
    if (patch.when !== undefined) setSWhen(patch.when)
    if (inCoupleTwo) {
      if (!couple2Pick) setCouple2Pick(activeCouple2Item.id)
    } else {
      setKhadOverridden(true)
      // If user is already paused/viewing a Couple 1 verb and toggles gender or tense, re-sync playback smoothly
      if (activeAction && (patch.gen !== undefined || patch.when !== undefined || patch.per !== undefined)) {
        setNeutralRest(false)
        setClipPlayP(0)
      }
    }
  }

  // Compute Sanskrit line for current step
  const activeStepLine = useMemo(() => {
    if (p < 0.14) return null

    if (inCoupleOne) {
      if (couple1Adj) {
        const res = adjectiveLine(couple1Adj, sPer, sNum, sGen, sWhen, lang)
        return { noun: res.pronoun, stem: res.stem, end: res.end, fullDeva: res.fullDeva, en: res.en }
      }
      if (activeCouple1Verb === 'pat' && !khadOverridden) {
        const res = storyLine('pat', verbs.pat, 'p', sNum, 'm', sWhen, lang)
        if (res) return { noun: res.pronoun, stem: res.stem, end: res.end, fullDeva: res.fullDeva, en: res.en }
      }
      if (khadOverridden || activeAction) {
        const res = storyLine(activeCouple1Verb, verbs[activeCouple1Verb], sPer, sNum, sGen, sWhen, lang)
        if (res) return { noun: res.pronoun, actor: res.actor, receiver: res.receiver, stem: res.stem, end: res.end, fullDeva: res.fullDeva, en: res.en }
      }
      const syncedGen = scrollGenderAt(p, sGen)
      const res = storyLine(
        activeCouple1Verb,
        verbs[activeCouple1Verb],
        activeCouple1Verb === 'pat' ? 'p' : sPer,
        sNum,
        syncedGen,
        sWhen,
        lang,
      )
      if (res) return { noun: res.pronoun, actor: res.actor, receiver: res.receiver, stem: res.stem, end: res.end, fullDeva: res.fullDeva, en: res.en }
    }

    // Step 7: Second couple (verbs + adjectives)
    if (inCoupleTwo) {
      const cPer = couple2Pick ? sPer : activeCouple2Item.defaultPer
      const cNum = couple2Pick ? sNum : activeCouple2Item.defaultNum
      const cGen = couple2Pick ? sGen : activeCouple2Item.defaultGen
      if (activeCouple2Item.id === 'praise') {
        const res = praiseLine(cPer, cNum, cGen, sWhen, lang)
        return { noun: res.pronoun, actor: res.actor, receiver: res.receiver, stem: res.stem, end: res.end, fullDeva: res.fullDeva, en: res.en }
      }
      if (activeCouple2Item.kind === 'adj' && activeCouple2Item.adjKey) {
        const res = adjectiveLine(activeCouple2Item.adjKey, cPer, cNum, cGen, sWhen, lang)
        return { noun: res.pronoun, stem: res.stem, end: res.end, fullDeva: res.fullDeva, en: res.en }
      }
      if (activeCouple2Item.verbKey) {
        const res = storyLine(activeCouple2Item.verbKey, verbs[activeCouple2Item.verbKey], cPer, cNum, cGen, sWhen, lang)
        if (res) {
          return { noun: res.pronoun, actor: res.actor, receiver: res.receiver, stem: res.stem, end: res.end, fullDeva: res.fullDeva, en: res.en }
        }
      }
    }

    return null
  }, [p, inCoupleOne, inCoupleTwo, couple1Adj, sNum, sPer, sGen, sWhen, khadOverridden, couple2Pick, activeCouple2Item, verbs, activeCouple1Verb, activeAction, lang])

  const disabledWhens = useMemo<StoryWhen[]>(() => {
    if (inCoupleOne && couple1Adj) return []
    if (inCoupleTwo && activeCouple2Item.kind === 'adj') return []
    const vKey: StoryVerbKey | null = inCoupleTwo
      ? activeCouple2Item.verbKey ?? null
      : inCoupleOne
        ? activeCouple1Verb
        : null
    if (!vKey) return []
    const dhatu = verbs[vKey]
    const out: StoryWhen[] = []
    for (const w of ['lan', 'lat', 'lrt'] as StoryWhen[]) {
      if (!storyLine(vKey, dhatu, sPer, sNum, sGen, w)) out.push(w)
    }
    return out
  }, [inCoupleTwo, inCoupleOne, couple1Adj, activeCouple1Verb, activeCouple2Item, verbs, sPer, sNum, sGen])

  // Focal points keep both faces inside the 390px mobile crop
  const redFocalX = isMobile ? 0.89 : 0.5
  const blueFocalX = isMobile ? 0.13 : 0.5

  const renderedLine = useMemo(() => {
    if (!activeStepLine) return null
    const [stemSc, endSc] = splitScript(activeStepLine.stem, activeStepLine.end, sc)
    const nounSc = toScript(activeStepLine.noun, sc)
    const actorSc = activeStepLine.actor ? toScript(activeStepLine.actor, sc) : nounSc
    const receiverSc = activeStepLine.receiver ? toScript(activeStepLine.receiver, sc) : ''
    const fullIast = iast(activeStepLine.fullDeva)
    return { ...activeStepLine, nounSc, actorSc, receiverSc, stemSc, endSc, fullIast }
  }, [activeStepLine, sc])

  const pairedLine = useMemo(() => {
    if (inCoupleOne && !couple1Adj) {
      const syncedGen = khadOverridden || activeAction ? sGen : scrollGenderAt(p, sGen)
      const pPer = activeCouple1Verb === 'pat' ? 'p' : sPer
      const pair = pairedStoryLine(activeCouple1Verb, verbs.drish, verbs.grah, verbs.has, pPer, sNum, syncedGen, sWhen, lang)
      if (!pair) return null
      return { ...pair, devaSc: toScript(pair.fullDeva, sc), iast: iast(pair.fullDeva) }
    }
    if (inCoupleTwo && activeCouple2Item.kind === 'verb' && (activeCouple2Item.verbKey === 'pracch' || activeCouple2Item.id === 'praise')) {
      const cPer = couple2Pick ? sPer : activeCouple2Item.defaultPer
      const cNum = couple2Pick ? sNum : activeCouple2Item.defaultNum
      const cGen = couple2Pick ? sGen : activeCouple2Item.defaultGen
      const key = activeCouple2Item.id === 'praise' ? 'praise' : 'pracch'
      const pair = pairedStoryLine(key, verbs.drish, verbs.grah, verbs.has, cPer, cNum, cGen, sWhen, lang)
      if (!pair) return null
      return { ...pair, devaSc: toScript(pair.fullDeva, sc), iast: iast(pair.fullDeva) }
    }
    return null
  }, [inCoupleOne, inCoupleTwo, couple1Adj, khadOverridden, activeAction, sGen, sPer, sNum, sWhen, p, activeCouple1Verb, activeCouple2Item, couple2Pick, verbs.drish, verbs.grah, verbs.has, lang, sc])

  const skFont = sc === 'deva' ? 'var(--font-sk-deva)' : `var(--font-sk-${sc})`

  const activeClipSpec = activeAction ? actionClipSpec(activeAction, sPer, sGen) : null
  const breatheWave = 0.5 - 0.5 * Math.cos(loopP * Math.PI * 2) // smooth 0 -> 1 -> 0 loop

  const activeClipProgress = (videoName: 'front' | 'fall' | 'give' | 'eat-loop', fallbackScrollP: number) => {
    if (!activeClipSpec || activeClipSpec.video !== videoName) return fallbackScrollP
    const { start, end } = activeClipSpec
    const span = end - start
    if (videoName === 'front') return loopP
    if (sWhen === 'lan') return end - span * 0.08 * breatheWave
    if (sWhen === 'lrt') return start + span * 0.08 * breatheWave
    if (neutralRest || reducedMotion) {
      return activeAction === 'throw' ? start + span * (0.72 - 0.12 * breatheWave) : end - span * 0.1 * breatheWave
    }
    return start + span * clipPlayP
  }

  const activeVideo = resolveActiveVideo(p, inCoupleOne ? activeClipSpec : null)

  return (
    <div className="relative z-[2] min-h-screen bg-[#07111A] text-[#F7F5F0]">
      {/* Minimal clean header: logo, small script menu, and one CTA */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#07111A]/45 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-8">
          <Link href={`${base}/${query}`} className="flex items-baseline gap-2 no-underline">
            <Wordmark tone="light" className="text-[26px] leading-[1.15]" />
          </Link>

          <div className="flex items-center gap-2">
            <div role="group" aria-label={t('nav.script')} className="seg bg-black/45">
              {SCRIPTS.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  onClick={() => set({ sc: x.id })}
                  aria-pressed={sc === x.id}
                  className={cn(
                    'min-h-8 min-w-8 border-r border-white/18 px-2 text-[13px] last:border-r-0 transition-colors',
                    sc === x.id ? 'bg-[#F2F1ED] font-bold text-[#1D1C19]' : 'text-[#FFFAEA] hover:bg-white/15',
                  )}
                  style={{ fontFamily: x.font }}
                >
                  {x.short}
                  <span className="sr-only"> {x.name}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => set({ tr: !tr })}
              aria-pressed={tr}
              className={cn(
                'min-h-8 rounded-[4px] border border-white/25 px-2 font-mono text-[11px] font-semibold uppercase transition-colors',
                tr ? 'bg-[#F2F1ED] text-[#1D1C19]' : 'bg-black/45 text-[#FFFAEA] hover:border-white',
              )}
            >
              {tr ? t('nav.iastOn') : t('nav.iastOff')}
            </button>

            <Link
              href={`${base}/path${query}`}
              className="hidden min-h-8 items-center rounded-[4px] bg-[#F07A57] px-3 font-mono text-[11px] font-semibold tracking-[0.1em] text-[#0B0A09] uppercase no-underline transition-transform hover:-translate-y-0.5 sm:inline-flex"
            >
              {copy.beginWithA}
            </Link>
          </div>
        </div>
      </header>

      {/* 8.2x viewport scroll-story track */}
      <div ref={trackRef} className="relative h-[820vh]">
        <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[#07111A]">
          {/* SCENE 1: Top-loop overhead mango leaves (p < 0.14) */}
          <div
            className="absolute inset-0"
            style={{ opacity: activeVideo === 'top' ? 1 : 0, pointerEvents: activeVideo === 'top' ? 'auto' : 'none' }}
          >
            <div
              className="size-full will-change-transform"
              style={{
                transform: reducedMotion ? 'none' : `scale(${1 + clamp01(p / 0.14) * 0.45})`,
                transformOrigin: '48% 48%',
              }}
            >
              {reducedMotion ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src="/story/0-poster.webp"
                  fetchPriority="high"
                  alt="A man and woman seen from above through mango tree leaves on a marble terrace"
                  className="size-full object-cover object-center"
                />
              ) : (
                <>
                  <StoryFrameCanvas
                    name="top-loop"
                    progress={loopP}
                    shouldLoad={topHydrated && p < 0.25}
                    focalX={0.5}
                    focalY={0.48}
                    alt="A man and woman seen from above through mango tree leaves swaying in a gentle breeze"
                    onFirstFrame={() => setTopReady(true)}
                  />
                  {!topReady && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src="/story/0-poster.webp"
                      fetchPriority="high"
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 size-full object-cover object-center"
                    />
                  )}
                </>
              )}
            </div>
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-[#07111A]/90 via-[#07111A]/25 to-black/30"
            />
            <div className="absolute inset-x-0 bottom-8 mx-auto max-w-[920px] px-5 text-center sm:bottom-12">
              <h1
                className={cn(
                  'serif-disp text-[#FFFAEA] drop-shadow-[0_2px_18px_rgba(0,0,0,0.65)]',
                  lang === 'en' ? 'text-4xl leading-tight sm:text-6xl' : 'text-3xl leading-snug sm:text-5xl',
                )}
              >
                {copy.heroTitle}
              </h1>
              <p
                className={cn(
                  'mx-auto mt-3 max-w-[600px] leading-relaxed text-white/85',
                  lang === 'en' ? 'text-base sm:text-lg' : 'text-sm sm:text-base',
                )}
              >
                {copy.heroSub}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href={`${base}/path${query}`}
                  className={cn(
                    'inline-flex min-h-11 items-center rounded-[4px] bg-[#F2F1ED] px-5 text-xs font-semibold text-[#1D1C19] no-underline transition-colors hover:bg-[#F07A57] hover:text-[#0B0A09]',
                    lang === 'en' ? 'font-mono tracking-[0.12em] uppercase' : 'font-sans tracking-normal',
                  )}
                >
                  {copy.beginWithA} →
                </Link>
                <span
                  className={cn(
                    'text-xs text-[#FFFAEA] drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]',
                    lang === 'en' ? 'font-mono tracking-[0.14em] uppercase' : 'font-sans tracking-normal',
                  )}
                >
                  {copy.scrollCue}
                </span>
              </div>
            </div>
          </div>

          {/* COUPLE 1 PURE VIDEO LAYERS (kept mounted, 100% hard switch -> zero flicker & zero ghosting) */}
          {p >= 0.04 && p < 0.72 && (
            <>
              {/* front-loop-1 (living neutral / talk / look) */}
              <div className="absolute inset-0" style={{ opacity: activeVideo === 'front' ? 1 : 0, pointerEvents: 'none' }}>
                {reducedMotion ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src="/story/1.png"
                    alt="Couple conversing on the marble terrace"
                    className="size-full object-cover"
                    style={{ objectPosition: `${redFocalX * 100}% 42%` }}
                  />
                ) : (
                  <StoryFrameCanvas
                    name="front-loop-1"
                    progress={loopP}
                    shouldLoad
                    focalX={redFocalX}
                    focalY={0.42}
                    alt="Couple on the marble terrace beneath a mango tree in a gentle breeze"
                    fallbackSrc="/story/1.png"
                  />
                )}
              </div>

              {/* fall.mp4 (mango falls -> she catches) */}
              <div className="absolute inset-0" style={{ opacity: activeVideo === 'fall' ? 1 : 0, pointerEvents: 'none' }}>
                <StoryFrameCanvas
                  name="fall"
                  progress={activeClipProgress('fall', clamp01((p - 0.24) / 0.11))}
                  shouldLoad={p >= 0.08}
                  focalX={redFocalX}
                  focalY={0.42}
                  alt="A ripe mango falls from the branch and the seated woman catches it in both hands"
                  fallbackSrc="/story/2.png"
                />
              </div>

              {/* give.mp4 (she eats -> gives to him) */}
              <div className="absolute inset-0" style={{ opacity: activeVideo === 'give' ? 1 : 0, pointerEvents: 'none' }}>
                <StoryFrameCanvas
                  name="give"
                  progress={activeClipProgress('give', clamp01((p - 0.35) / 0.10))}
                  shouldLoad={p >= 0.14}
                  focalX={redFocalX}
                  focalY={0.42}
                  alt="She takes a bite of the mango and gives it to the man"
                  fallbackSrc="/story/5.png"
                />
              </div>

              {/* couple-1-eat-loop.mp4 (he eats -> gives to her -> she eats -> throws seed) */}
              <div className="absolute inset-0" style={{ opacity: activeVideo === 'eat-loop' ? 1 : 0, pointerEvents: 'none' }}>
                <StoryFrameCanvas
                  name="couple-1-eat-loop"
                  frameCount={289}
                  progress={activeClipProgress('eat-loop', clamp01((p - 0.45) / 0.12))}
                  shouldLoad={p >= 0.14}
                  focalX={redFocalX}
                  focalY={0.42}
                  alt="The man eats, gives the fruit back, and she eats and throws the seed"
                  fallbackSrc="/story/6.png"
                />
              </div>
            </>
          )}

          {/* SCENE 6: couple-transition.mp4 (193 frames) */}
          {p >= 0.48 && p < 0.75 && (
            <div className="absolute inset-0" style={{ opacity: activeVideo === 'couple-transition' ? 1 : 0, pointerEvents: 'none' }}>
              {reducedMotion ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src="/story/blue-couple.png"
                  alt="Transition across the terrace to the second couple"
                  className="size-full object-cover"
                  style={{ objectPosition: `${blueFocalX * 100}% 40%` }}
                />
              ) : (
                <StoryFrameCanvas
                  name="couple-transition"
                  frameCount={193}
                  progress={clamp01((p - 0.61) / 0.08)}
                  shouldLoad
                  focalX={0.5}
                  focalY={0.42}
                  alt="Camera moves smoothly across the terrace from the first couple to the second couple"
                  fallbackSrc="/story/blue-couple.png"
                />
              )}
            </div>
          )}

          {/* SCENE 7: Second couple (blue-loop) */}
          {p >= 0.56 && p < 0.85 && (
            <div className="absolute inset-0" style={{ opacity: activeVideo === 'blue' ? 1 : 0, pointerEvents: activeVideo === 'blue' ? 'auto' : 'none' }}>
              {reducedMotion ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src="/story/blue-couple.png"
                  alt="Woman in a blue sari standing and speaking beside a seated man"
                  className="size-full object-cover"
                  style={{ objectPosition: `${blueFocalX * 100}% 40%` }}
                />
              ) : (
                <StoryFrameCanvas
                  name="blue-loop"
                  progress={loopP}
                  shouldLoad
                  focalX={blueFocalX}
                  focalY={0.40}
                  alt="Woman in a blue sari standing and gesturing gently while the man sits and listens"
                  fallbackSrc="/story/blue-couple.png"
                />
              )}
            </div>
          )}

          {/* SCENE 7.5: pavillion-transition.mp4 (217 frames) */}
          {p >= 0.68 && p < 0.92 && (
            <div className="absolute inset-0" style={{ opacity: activeVideo === 'pavillion-transition' ? 1 : 0, pointerEvents: 'none' }}>
              {reducedMotion ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src="/story/pavilion.png"
                  alt="Entering the garden pavilion where Shiva and Panini sit"
                  className="size-full object-cover object-center"
                />
              ) : (
                <StoryFrameCanvas
                  name="pavillion-transition"
                  frameCount={217}
                  progress={clamp01((p - 0.80) / 0.08)}
                  shouldLoad
                  focalX={0.5}
                  focalY={0.44}
                  alt="Camera glides down the garden path from the blue couple into the stone pavilion"
                  fallbackSrc="/story/pavilion.png"
                />
              )}
            </div>
          )}

          {/* SCENE 8: pavillion.mp4 + golden damaru stream + 14 Maheshvara Sutras */}
          {p >= 0.75 && (
            <div className="absolute inset-0" style={{ opacity: activeVideo === 'pavillion' ? 1 : 0, pointerEvents: activeVideo === 'pavillion' ? 'auto' : 'none' }}>
              {reducedMotion ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src="/story/pavilion.png"
                  alt="Shiva holding the damaru drum while sage Panini writes on palm-leaf manuscripts"
                  className="size-full object-cover object-center"
                />
              ) : (
                <StoryFrameCanvas
                  name="pavillion"
                  progress={loopP}
                  shouldLoad
                  focalX={0.5}
                  focalY={0.45}
                  alt="Shiva sounding the damaru while sage Panini writes on palm-leaf manuscripts"
                  fallbackSrc="/story/pavilion.png"
                />
              )}

              <DamaruStreamCanvas active={!reducedMotion && activeVideo === 'pavillion'} beat={sutraCount} />

              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-[#07111A]/95 via-[#07111A]/55 to-black/20"
              />

              <div className="absolute inset-x-0 bottom-6 z-20 mx-auto max-w-[1040px] px-4 sm:bottom-10 sm:px-8">
                {sutraCount > 0 && (
                  <div
                    aria-live="polite"
                    className="mb-4 flex flex-wrap gap-1.5"
                  >
                    {MAHESHVARA_SUTRAS.slice(0, sutraCount).map((s, idx) => (
                      <span
                        key={s}
                        className="rounded-full border border-white/25 bg-[#07111A]/75 px-3 py-1 text-sm text-[#FFFAEA] backdrop-blur-sm sm:text-base"
                        style={{ fontFamily: skFont }}
                        lang="sa"
                      >
                        <span className="mr-1 font-mono text-xs text-[#F07A57]">{idx + 1}.</span>
                        {toScript(s, sc)}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <p
                    className={cn(
                      'serif-disp max-w-[660px] text-[#FFFAEA] drop-shadow-[0_2px_14px_rgba(0,0,0,0.8)]',
                      lang === 'en' ? 'text-2xl leading-snug sm:text-3xl' : 'text-xl leading-snug sm:text-2xl',
                    )}
                  >
                    {copy.sutrasLine}
                  </p>

                  <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={startDrum}
                      className={cn(
                        'min-h-10 rounded-full border border-[#C8A86B]/80 bg-[#07111A]/65 px-4 text-xs font-semibold text-[#FFFAEA] backdrop-blur-sm transition-colors hover:bg-[#C8A86B] hover:text-[#0B0A09]',
                        lang === 'en' ? 'font-mono tracking-[0.1em] uppercase' : 'font-sans tracking-normal',
                      )}
                    >
                      {sutraCount === 0
                        ? copy.tapDrum
                        : sutraCount < MAHESHVARA_SUTRAS.length
                          ? copy.sounding
                          : copy.tapAgain}
                    </button>
                    {drumPlaying && sutraCount < MAHESHVARA_SUTRAS.length && (
                      <button
                        type="button"
                        onClick={() => {
                          setDrumPlaying(false)
                          setSutraCount(MAHESHVARA_SUTRAS.length)
                        }}
                        className="min-h-10 rounded-full border border-white/25 px-3 font-mono text-[11px] text-white/80 uppercase hover:border-white hover:text-white"
                      >
                        {copy.skip}
                      </button>
                    )}
                    <Link
                      href={`${base}/path${query}`}
                      className="inline-flex min-h-10 items-center rounded-full bg-[#F2F1ED] px-5 font-mono text-[11px] font-semibold tracking-[0.12em] text-[#1D1C19] uppercase no-underline transition-colors hover:bg-[#F07A57] hover:text-[#0B0A09]"
                    >
                      {copy.beginWithA} →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Soft editorial scrim for mobile (<640px) */}
          {(inCoupleOne || inCoupleTwo) && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[44vh] bg-gradient-to-t from-[#07111A]/90 via-[#07111A]/45 to-transparent sm:h-[26vh]"
            />
          )}

          {/* Editorial Sky Focal Point: Left sky on Couple 1, Right sky on Couple 2 (lower band on mobile) */}
          {(inCoupleOne || inCoupleTwo) && (
              <div
                className={cn(
                  'pointer-events-none fixed inset-x-0 z-20 px-4 sm:inset-x-auto sm:top-[20%] sm:bottom-auto sm:px-0',
                  sPer === 'p' ? 'bottom-[124px]' : 'bottom-[106px]',
                  inCoupleOne
                    ? lang === 'en'
                      ? 'sm:left-[max(2rem,4vw)] sm:max-w-[700px]'
                      : 'sm:left-[max(2rem,4vw)] sm:max-w-[740px]'
                    : lang === 'en'
                      ? 'sm:right-[max(2rem,4vw)] sm:max-w-[580px] sm:text-right'
                      : 'sm:right-[max(2rem,4vw)] sm:max-w-[660px] sm:text-right',
                )}
              >
              {/* Couple 1: Row 1 = 7 story verbs, Row 2 = 3 adjectives (no orphan wrap) */}
              {inCoupleOne && (
                <div className="pointer-events-auto mb-3 flex flex-col gap-1.5 border-b border-white/15 pb-2.5">
                  <div
                    className={cn(
                      'flex flex-wrap items-center gap-y-1.5',
                      lang === 'en' ? 'gap-x-3.5' : 'gap-x-2.5',
                    )}
                  >
                    {COUPLE1_ACTIONS.map((v) => {
                      const on = !couple1Adj && currentCouple1Action === v.id
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => triggerCouple1Action(v.id)}
                          aria-pressed={on}
                          className={cn(
                            'relative whitespace-nowrap pb-1 transition-colors focus-visible:outline-2 focus-visible:outline-[#FFFAEA]',
                            lang === 'en' ? 'text-sm' : 'text-xs',
                            on ? 'font-semibold text-[#FFFAEA]' : 'text-white/85 hover:text-white',
                          )}
                        >
                          <span style={{ fontFamily: skFont }} lang="sa">{toScript(v.root, sc)}</span>
                          <span className="ml-1 text-xs opacity-85">{copy.couple1Labels[v.id]}</span>
                          {on && <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] bg-[#F07A57]" />}
                        </button>
                      )
                    })}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-mono text-[10px] tracking-[0.14em] text-[#E5C98E] uppercase">
                      Adj
                    </span>
                    {COUPLE1_ADJS.map((adj) => {
                      const on = couple1Adj === adj.id
                      return (
                        <button
                          key={adj.id}
                          type="button"
                          onClick={() => pickCouple1Adj(adj.id)}
                          aria-pressed={on}
                          className={cn(
                            'relative whitespace-nowrap pb-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-[#FFFAEA]',
                            on ? 'font-semibold text-[#FFFAEA]' : 'text-white/80 hover:text-white',
                          )}
                        >
                          <span style={{ fontFamily: skFont }} lang="sa">{toScript(adj.root, sc)}</span>
                          <span className="ml-1 opacity-85">{copy.couple1AdjLabels[adj.id]}</span>
                          {on && <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C8A86B]" />}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {inCoupleTwo && (
                <div className="pointer-events-auto mb-3 flex flex-col gap-1.5 border-b border-white/15 pb-2.5 sm:items-end">
                  <div
                    className={cn(
                      'flex flex-wrap items-center gap-y-1.5 sm:justify-end',
                      lang === 'en' ? 'gap-x-3.5' : 'gap-x-2.5',
                    )}
                  >
                    {COUPLE2_ITEMS.filter((x) => x.kind === 'verb').map((item) => {
                      const on = activeCouple2Item.id === item.id
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => pickCouple(item)}
                          aria-pressed={on}
                          className={cn(
                            'relative whitespace-nowrap pb-1 transition-colors focus-visible:outline-2 focus-visible:outline-[#FFFAEA]',
                            lang === 'en' ? 'text-sm' : 'text-xs',
                            on ? 'font-semibold text-[#FFFAEA]' : 'text-white/85 hover:text-white',
                          )}
                        >
                          <span style={{ fontFamily: skFont }} lang="sa">{toScript(item.root, sc)}</span>
                          <span className="ml-1 text-xs opacity-85">{copy.couple2Labels[item.id]}</span>
                          {on && <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] bg-[#F07A57]" />}
                        </button>
                      )
                    })}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:justify-end">
                    <span className="font-mono text-[10px] tracking-[0.14em] text-[#E5C98E] uppercase">
                      Adj
                    </span>
                    {COUPLE2_ITEMS.filter((x) => x.kind === 'adj').map((item) => {
                      const on = activeCouple2Item.id === item.id
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => pickCouple(item)}
                          aria-pressed={on}
                          className={cn(
                            'relative whitespace-nowrap pb-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-[#FFFAEA]',
                            on ? 'font-semibold text-[#FFFAEA]' : 'text-white/80 hover:text-white',
                          )}
                        >
                          <span style={{ fontFamily: skFont }} lang="sa">{toScript(item.root, sc)}</span>
                          <span className="ml-1 opacity-85">{copy.couple2Labels[item.id]}</span>
                          {on && <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C8A86B]" />}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Cohesive frosted-glass sentence + paired reaction stage */}
              {renderedLine && (
                <div
                  className={cn(
                    'pointer-events-auto inline-flex max-w-full flex-col gap-2 rounded-2xl border border-white/15 bg-[#07111A]/60 px-4 py-3.5 shadow-[0_10px_32px_rgba(0,0,0,0.4)] backdrop-blur-md sm:px-5 sm:py-4',
                    inCoupleTwo && 'sm:items-end sm:text-right',
                  )}
                >
                  <div
                    className={cn(
                      'flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[#FFFAEA]',
                      pairedLine
                        ? sc === 'deva' ? 'text-2xl leading-tight sm:text-4xl' : 'text-xl leading-snug sm:text-3xl'
                        : sc === 'deva' ? 'text-3xl leading-tight sm:text-5xl' : 'text-2xl leading-snug sm:text-4xl',
                      inCoupleTwo && 'sm:justify-end',
                    )}
                    style={{ fontFamily: skFont }}
                    lang="sa"
                  >
                    <span>{renderedLine.actorSc}</span>
                    {renderedLine.receiverSc && (
                      <span className="text-[#F2DCAB]">{renderedLine.receiverSc}</span>
                    )}
                    <span>
                      {renderedLine.stemSc}
                      <span className="font-bold text-[#F07A57]">{renderedLine.endSc}</span>
                    </span>
                    <StorySpeak text={renderedLine.fullDeva} />
                  </div>
                  <div className={cn('flex flex-wrap items-baseline gap-x-3 gap-y-1', inCoupleTwo && 'sm:justify-end')}>
                    {tr && (
                      <span className="font-serif text-base italic text-white/90 sm:text-xl">
                        {renderedLine.fullIast}
                      </span>
                    )}
                    <span
                      className={cn(
                        'text-xs text-white/90',
                        lang === 'en' ? 'font-mono tracking-[0.1em] uppercase' : 'font-sans tracking-normal',
                      )}
                    >
                      {renderedLine.en}
                    </span>
                  </div>
                  {pairedLine && (
                    <div className={cn('mt-1 flex flex-col gap-1 border-t border-white/15 pt-2.5', inCoupleTwo && 'sm:items-end')}>
                      <div
                        className={cn(
                          'flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[#F2DCAB]',
                          sc === 'deva' ? 'text-2xl leading-tight sm:text-4xl' : 'text-xl leading-snug sm:text-3xl',
                          inCoupleTwo && 'sm:justify-end',
                        )}
                        style={{ fontFamily: skFont }}
                        lang="sa"
                      >
                        <span>{pairedLine.devaSc}</span>
                        <StorySpeak text={pairedLine.fullDeva} />
                      </div>
                      <div className={cn('flex flex-wrap items-baseline gap-x-3 gap-y-1', inCoupleTwo && 'sm:justify-end')}>
                        {tr && (
                          <span className="font-serif text-base italic text-[#F2DCAB]/90 sm:text-xl">
                            {pairedLine.iast}
                          </span>
                        )}
                        <span
                          className={cn(
                            'text-xs text-[#F2DCAB]/90',
                            lang === 'en' ? 'font-mono tracking-[0.1em] uppercase' : 'font-sans tracking-normal',
                          )}
                        >
                          {pairedLine.en}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Clean layer stack: active video sits at z-[2] */}
        </div>
      </div>

      {/* Redesigned ultra-slim hairline footer (visible only in Steps 2-7) */}
      <StoryFooter
        visible={footerVisible}
        per={sPer}
        num={sNum}
        gen={sGen}
        when={sWhen}
        onChange={handleFooterChange}
        disabledWhens={disabledWhens}
      />

      <StoryBelowSection />
    </div>
  )
}
