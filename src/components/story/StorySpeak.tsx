'use client'
import { useEffect, useState } from 'react'
import { audioKey } from '@/lib/audio'
import { cn } from '@/lib/utils'

type Rec = Record<string, { url: string; kind: 'rec' | 'ai' }>
let recsPromise: Promise<Rec> | null = null
const loadRecordings = (): Promise<Rec> =>
  (recsPromise ??= fetch('/audio-index')
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({})) as Promise<Rec>)

let activeAudio: HTMLAudioElement | null = null

/**
 * Speaker button for the scroll-story landing page.
 * Uses only files served from public/audio/; hides completely if no file exists.
 * Never falls back to synthetic speechSynthesis.
 */
export function StorySpeak({ text, className }: { text: string; className?: string }) {
  const [url, setUrl] = useState<string | null>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    let alive = true
    const key = text.trim()
    loadRecordings().then((all) => {
      if (!alive) return
      const rec = key ? all[audioKey(key)] || all[key] : undefined
      setUrl(rec?.url ?? null)
    })
    return () => {
      alive = false
    }
  }, [text])

  if (!url) return null

  const toggle = () => {
    if (playing) {
      activeAudio?.pause()
      setPlaying(false)
      return
    }
    activeAudio?.pause()
    const a = new Audio(url)
    activeAudio = a
    setPlaying(true)
    a.onended = a.onerror = () => setPlaying(false)
    a.play().catch(() => setPlaying(false))
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Listen to ${text}`}
      className={cn(
        'inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-white/30 bg-black/35 text-[#FFFAEA] backdrop-blur-sm transition-colors hover:border-white hover:bg-black/55',
        playing && 'border-[#F07A57] bg-[#F07A57] text-[#0B0A09]',
        className,
      )}
    >
      {playing ? (
        <svg aria-hidden width="12" height="12" viewBox="0 0 12 12">
          <rect x="2" y="2" width="3" height="8" fill="currentColor" />
          <rect x="7" y="2" width="3" height="8" fill="currentColor" />
        </svg>
      ) : (
        <svg aria-hidden width="14" height="14" viewBox="0 0 14 14">
          <path d="M2 5h2.5L8 2v10L4.5 9H2z" fill="currentColor" />
          <path
            d="M10 4.5a3.5 3.5 0 0 1 0 5M11.5 3a5.5 5.5 0 0 1 0 8"
            stroke="currentColor"
            strokeWidth="1.3"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      )}
    </button>
  )
}
