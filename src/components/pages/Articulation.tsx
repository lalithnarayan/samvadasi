'use client'
import { useRef, useState } from 'react'
import { DEEP, useSamvada } from '@/components/samvada/state'
import { Speak } from '@/components/samvada/Speak'
import { EXAMPLES, KINDS, NASAL, OTHERS, PLACES, ROWS, TONGUE, VOWELS, exampleMark, show } from '@/lib/articulation'
import { own, syllables } from '@/lib/scriptTrainer'
import { cn } from '@/lib/utils'

/**
 * "Where the sound is made": a side view of the mouth. Pick a sound and see the tongue, the lips,
 * the soft palate (nasal sounds) and the voice at the throat. Listen, or record yourself and compare.
 * Captions are in English; Sanskrit terms follow the learner's script.
 */

type Tab = 'cons' | 'vow' | 'semi' | 'nas'
const TABS: { id: Tab; en: string; term: string }[] = [
  { id: 'cons', en: 'Consonants', term: 'व्यञ्जन' },
  { id: 'vow', en: 'Vowels', term: 'स्वर' },
  { id: 'semi', en: 'Glides and hisses', term: 'अन्तस्थ ऊष्म' },
  { id: 'nas', en: 'Nasal and breath', term: 'अनुनासिक' },
]

const SKIN = '#f1cdb9', SKIN_LINE = '#c39a85', LIP = '#d9737c', TONGUE_FILL = '#e8858d', TONGUE_LINE = '#a9484f'
const TOUCH = '#1971c2', VOICE = '#7048e8', BREATH = '#2b8a3e', NOSE = '#e8590c'

/** Record the learner's own voice and play it back next to the model sound. */
function useMic() {
  const [url, setUrl] = useState<string | null>(null)
  const [rec, setRec] = useState(false)
  const [err, setErr] = useState(false)
  const mr = useRef<MediaRecorder | null>(null)
  const toggle = async () => {
    if (rec) { mr.current?.stop(); setRec(false); return }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true })
      const m = new MediaRecorder(s)
      const chunks: Blob[] = []
      m.ondataavailable = (e) => chunks.push(e.data)
      m.onstop = () => { s.getTracks().forEach((x) => x.stop()); setUrl((old) => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(new Blob(chunks)) }) }
      m.start(); mr.current = m; setRec(true); setErr(false)
      setTimeout(() => { if (m.state === 'recording') { m.stop(); setRec(false) } }, 4000)
    } catch { setErr(true) }
  }
  return { url, rec, err, toggle }
}

export function Articulation() {
  const { sc, subj } = useSamvada()
  const [tab, setTab] = useState<Tab>('cons')
  const [pl, setPl] = useState(0)
  const [kind, setKind] = useState(0)
  const [pick, setPick] = useState(0)
  const mic = useMic()
  const accent = DEEP[subj.color]
  const ownFont = sc === 'deva' ? undefined : `var(--font-sk-${sc})`

  const list = tab === 'vow' ? VOWELS : tab === 'semi' ? OTHERS : NASAL
  const o = tab === 'cons' ? null : list[Math.min(pick, list.length - 1)]
  const place = PLACES[pl]
  const pose = o ? o.pose : place.pose
  const flags = o ? o.f : KINDS[kind].f
  const letter = show(o ? o.d : ROWS[pl][kind])
  const say = o ? o.say : letter
  const cap = o ? o.cap : place.cap
  const ex = EXAMPLES[say]
  const mark = exampleMark(say)
  const tip = o ? '' : `${KINDS[kind].note} ${place.tip}`

  const { dy, lips, lipTeeth } = pose
  const upperMove = lips === 'round' ? 'translate(5 2)' : ''
  const lowerX = lips === 'round' ? 5 : lipTeeth ? -5 : 0
  const lowerY = (lips === 'closed' ? -6 : lipTeeth ? -8 : lips === 'round' ? -3 : 0) + dy
  const velum = flags.nasal
    ? 'M220 146 C206 152 194 166 187 184 C183 195 187 203 193 198 C200 190 208 176 216 163 Z'
    : 'M220 146 C202 148 184 156 170 166 C163 171 164 181 172 180 C188 176 204 168 216 163 Z'
  const pickTab = (t: Tab) => { setTab(t); setPick(0) }
  const chip = (on: boolean) => cn('flex flex-col items-center rounded-[14px] border py-2', on ? 'border-transparent' : 'border-ink/15')
  const chipOn = (on: boolean) => (on ? { background: `${accent}22`, boxShadow: `inset 0 0 0 2px ${accent}` } : undefined)

  return (
    <section aria-labelledby="ar-h" className="flex flex-col gap-3 rounded-[24px] bg-paper p-[clamp(18px,3vw,28px)]">
      <h2 id="ar-h" className="disp m-0 text-[22px] font-extrabold">Where the sound is made</h2>

      <div role="tablist" aria-label="Sound type" className="flex flex-wrap gap-1.5">
        {TABS.map((x) => (
          <button key={x.id} role="tab" aria-selected={tab === x.id} onClick={() => pickTab(x.id)}
            className={cn('pill min-h-10 rounded-full border px-4 text-sm font-semibold', tab === x.id ? 'border-transparent text-stone' : 'border-ink/25')}
            style={tab === x.id ? { background: accent } : undefined}>
            {x.en} <span className="opacity-70">· {own(x.term, sc)}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-[1.1fr_1fr] md:items-center">
        <svg viewBox="100 62 292 310" role="img" aria-label={`Side view of the mouth for ${own(letter, sc)}. ${cap}`} className="mx-auto h-auto w-full max-w-[400px]">
          <defs>
            <clipPath id="ar-clip"><rect x="100" y="62" width="292" height="310" rx="18" /></clipPath>
            <marker id="ar-n" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={NOSE} /></marker>
            <marker id="ar-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={BREATH} /></marker>
          </defs>
          <g clipPath="url(#ar-clip)">
            <rect x="100" y="62" width="292" height="310" fill="currentColor" fillOpacity=".05" />
            {/* skull, nose, upper lip, palate and the back wall of the throat: one piece, the air passages are the gaps */}
            <path d="M80 30 L314 30 C316 50 318 66 320 78 L368 134 C374 141 375 150 366 154 C358 157 348 156 340 160 C341 170 345 176 349 181 C354 187 353 196 346 200 C343 201 340 201 338 201 L328 200 L327 184 L313 184 C308 178 300 166 290 160 C270 150 240 152 216 162 C211 158 211 148 220 146 L296 142 C320 142 338 146 346 140 C350 134 340 120 326 106 C310 92 280 88 250 92 C215 96 188 108 176 128 C166 144 162 160 162 180 L161 300 C161 316 172 322 172 334 L172 400 L80 400 Z" fill={SKIN} stroke={SKIN_LINE} strokeWidth="1.5" strokeLinejoin="round" />
            {/* lower jaw, chin and the front of the neck: moves with the mouth opening */}
            <g transform={`translate(0 ${dy})`}>
              <path d="M325 211 C330 207 336 206 340 207 C349 208 355 215 353 223 C351 232 338 236 335 245 C333 255 341 262 341 272 C341 287 327 297 310 299 L264 303 C252 305 246 313 246 325 L248 420 L200 420 L200 306 C200 298 198 294 196 290 C191 280 184 270 179 259 C177 254 182 252 185 257 C190 268 198 277 204 284 L232 262 L290 224 L296 230 C302 230 308 228 311 223 L324 223 Z" fill={SKIN} stroke={SKIN_LINE} strokeWidth="1.5" strokeLinejoin="round" />
              <path d={TONGUE[pose.tongue]} fill={TONGUE_FILL} stroke={TONGUE_LINE} strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M311 224 C311 216 314 208 318 204 C322 208 324 216 323 224 Z" fill="#fffdf8" stroke="#a89888" strokeWidth="1.2" strokeLinejoin="round" />
              <text x="246" y="244" fontSize="9.5" fill="#7a2730" textAnchor="middle">tongue</text>
            </g>
            {/* soft palate: up for mouth sounds, down for nasal sounds */}
            <path d={velum} fill="#e7a3a6" stroke={TONGUE_LINE} strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M314 180 C314 188 316 195 320 199 C324 195 326 188 326 180 Z" fill="#fffdf8" stroke="#a89888" strokeWidth="1.2" strokeLinejoin="round" />
            {/* lips */}
            <path transform={upperMove} d="M349 181 C354 187 353 196 346 200 C343 201 340 201 338 201 L328 200 C336 196 344 190 349 181 Z" fill={LIP} stroke={TONGUE_LINE} strokeOpacity=".6" strokeWidth="1.2" strokeLinejoin="round" />
            <path transform={`translate(${lowerX} ${lowerY})`} d="M325 211 C330 207 336 206 340 207 C349 208 355 215 353 223 C352 229 346 233 340 236 C336 228 332 218 325 211 Z" fill={LIP} stroke={TONGUE_LINE} strokeOpacity=".6" strokeWidth="1.2" strokeLinejoin="round" />
            {/* part names */}
            <g fontSize="9.5" fill="currentColor" fillOpacity=".7">
              <text x="262" y="107" textAnchor="middle">nose</text>
              <text x="262" y="138" textAnchor="middle">hard palate</text>
              <text x={lips === 'round' ? 370 : 364} y="184">lips</text>
            </g>
            <g fontSize="9.5" fill="#5b3a2e">
              <text x="156" y="161" textAnchor="end">soft palate</text>
              <text x="164" y="342" textAnchor="end">{flags.voiced ? 'voice on' : 'voice off'}</text>
            </g>
            <path d="M158 158 L203 158" stroke="#5b3a2e" strokeOpacity=".6" strokeWidth="1" />
            <circle cx="204" cy="158" r="1.8" fill="#5b3a2e" />
            {/* what the sound does */}
            {flags.voiced
              ? <path d="M172 339 l4 -5 l5 10 l5 -10 l5 10 l5 -10 l4 5" fill="none" stroke={VOICE} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              : <path d="M172 339 h8 M192 339 h8" fill="none" stroke="#5b3a2e" strokeOpacity=".6" strokeWidth="2.2" strokeLinecap="round" />}
            {flags.nasal && <path d="M174 240 C172 212 170 190 174 168 C180 140 210 122 250 118 C290 114 320 122 340 138" fill="none" stroke={NOSE} strokeWidth="2.2" strokeDasharray="5 4" markerEnd="url(#ar-n)" />}
            {flags.breath && <path d={`M${lips === 'round' ? 366 : 359} 203 h24`} fill="none" stroke={BREATH} strokeWidth="2.2" strokeDasharray="5 4" markerEnd="url(#ar-b)" />}
            {pose.touch && <circle cx={pose.touch[0]} cy={pose.touch[1]} r="5.5" fill={TOUCH} stroke="#fff" strokeWidth="2" />}
            {pose.near && <circle cx={pose.near[0]} cy={pose.near[1]} r="8" fill="none" stroke={TOUCH} strokeWidth="2" strokeDasharray="4 3" />}
          </g>
        </svg>

        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <span lang="sa" className="text-[64px] leading-none" style={{ fontFamily: 'var(--font-sk-deva)' }}>{letter}</span>
            <span className="text-[26px]" style={{ fontFamily: ownFont, color: accent }}>{own(letter, sc)}</span>
          </div>
          <p className="m-0 text-[15px]">{cap}</p>
          {tip && <p className="m-0 text-[13px] opacity-75">{tip}</p>}
          {ex && (
            <div className="flex items-center gap-3 rounded-[16px] border border-ink/12 px-3 py-2">
              <Speak text={ex.w} label={`Listen: ${ex.w}`} />
              <div className="flex min-w-0 flex-col">
                <span className="text-[12px] opacity-65">as in</span>
                <span lang="sa" className="text-[24px] leading-[1.3]" style={{ fontFamily: 'var(--font-sk-deva)' }}>
                  {syllables(ex.w).map((y, k) => <span key={k} style={y.includes(mark) ? { color: accent, fontWeight: 700 } : undefined}>{y}</span>)}
                </span>
                <span className="text-[14px]"><span style={{ fontFamily: ownFont }}>{own(ex.w, sc)}</span> <span className="opacity-70">· {ex.en}</span></span>
              </div>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <Speak text={say} label="Listen" className="size-11" />
            <span className="text-sm font-semibold">Listen</span>
            <button onClick={mic.toggle} aria-pressed={mic.rec} className="pill min-h-10 rounded-full border border-ink/30 px-5 text-sm font-semibold">{mic.rec ? 'Stop' : 'Record yourself'}</button>
            {mic.url && <audio src={mic.url} controls className="h-10 max-w-[200px]" />}
          </div>
          {mic.err && <p className="m-0 text-[13px]">The microphone is blocked. Allow it in your browser to record.</p>}
          <p className="m-0 flex flex-wrap gap-x-4 gap-y-1 text-[12px] opacity-75">
            <span><b style={{ color: TOUCH }}>●</b> touch</span>
            <span><b style={{ color: TOUCH }}>◌</b> close, no touch</span>
            <span><b style={{ color: VOICE }}>∿</b> voice</span>
            <span><b style={{ color: BREATH }}>⇢</b> breath</span>
            <span><b style={{ color: NOSE }}>⇢</b> through the nose</span>
          </p>
        </div>
      </div>

      {tab === 'cons' ? (
        <div className="flex flex-col gap-2">
          <div role="group" aria-label="Place" className="flex flex-wrap gap-1.5">
            {PLACES.map((p, i) => (
              <button key={p.key} aria-pressed={pl === i} onClick={() => setPl(i)}
                className={cn('pill min-h-10 rounded-full border px-4 text-sm font-semibold', pl === i ? 'border-transparent text-stone' : 'border-ink/25')}
                style={pl === i ? { background: accent } : undefined}>{p.en} <span className="opacity-70">· {own(p.term, sc)}</span></button>
            ))}
          </div>
          <div className="grid grid-cols-5 gap-1.5 text-center text-[11px] opacity-65">{KINDS.map((k) => <span key={k.en}>{k.en}</span>)}</div>
          <div className="grid grid-cols-5 gap-1.5">
            {ROWS[pl].map((c, i) => (
              <button key={c} aria-pressed={kind === i} onClick={() => setKind(i)} className={chip(kind === i)} style={chipOn(kind === i)}>
                <span lang="sa" className="text-[28px] leading-[1.3]" style={{ fontFamily: 'var(--font-sk-deva)' }}>{c}</span>
                <span className="text-[14px] opacity-80" style={{ fontFamily: ownFont }}>{own(c, sc)}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {list.map((x, i) => (
            <button key={x.d} aria-pressed={pick === i} onClick={() => setPick(i)} className={cn(chip(pick === i), 'min-w-[64px] px-3')} style={chipOn(pick === i)}>
              <span lang="sa" className="text-[28px] leading-[1.3]" style={{ fontFamily: 'var(--font-sk-deva)' }}>{show(x.d)}</span>
              <span className="text-[14px] opacity-80" style={{ fontFamily: ownFont }}>{own(show(x.d), sc)}</span>
            </button>
          ))}
        </div>
      )}
      <p className="m-0 text-[12px] opacity-60">Each sound is read slowly by the AI voice. A teacher&apos;s recording replaces it when one exists.</p>
    </section>
  )
}
