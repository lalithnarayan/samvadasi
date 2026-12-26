'use client'
import { GENDERS, NUMS, PERSONS, WHENS, toScript } from '@/lib/grammar'
import { subjectLabel } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { DEEP, useSamvada } from './state'

/**
 * WHO (person × number × gender) and WHEN control strip.
 * Sized tightly so all controls (including all 6 tenses) fit cleanly at 1440px without clipping.
 */
export function Dock({ variant = 'lapis', embedded = false }: { variant?: 'paper' | 'lapis'; embedded?: boolean }) {
  const { per, num, gen, when, sc, subj, morph, set, t, lang } = useSamvada()
  const genderMatters = when === 'kta' || per === 'r' || per === 'p'
  const skf = `var(--font-sk-${sc})`
  const lapis = variant === 'lapis'

  const segCls = lapis
    ? 'flex flex-none gap-0 rounded-[4px] border border-white/25 overflow-hidden bg-black/15'
    : 'seg bg-paper'

  const btnBase = 'flex min-h-[36px] shrink-0 items-center justify-center gap-1 border-r last:border-r-0 px-2 text-[11.5px] leading-tight transition-colors'
  const btnIdle = lapis
    ? 'border-white/15 text-white/80 hover:bg-white/10 hover:text-white'
    : 'border-ink/14 text-ink/80 hover:bg-ink/6 hover:text-ink'
  const btnOn = lapis
    ? 'border-white/20 bg-[#F2F1ED] text-[#1D1C19] font-bold'
    : 'border-press bg-press text-paper font-bold'

  return (
    <div
      role="region"
      aria-label={t('dock.region')}
      className={cn(
        !embedded && 'sticky bottom-0 z-20',
        embedded
          ? 'bg-transparent text-[#F7F5F0]'
          : lapis
            ? 'border-t border-white/22 bg-[#023A61]/95 text-[#F7F5F0] backdrop-blur-md'
            : 'border-t border-ink/20 bg-paper/95 text-ink backdrop-blur-md'
      )}
    >
      <div className={cn(embedded ? 'px-[clamp(14px,2.5vw,32px)] py-2.5' : 'wrap py-2.5', 'flex flex-col gap-1.5')}>
        <div className="drow justify-between gap-2">
          <div className="flex shrink-0 items-center gap-2">
            <span aria-live="polite" className="flex min-w-[96px] shrink-0 items-baseline gap-1.5 pr-1">
              <span
                key={morph}
                className="ending text-[22px] leading-[1.2] font-bold"
                style={{
                  color: lapis ? '#FF9A7A' : DEEP[subj.color],
                  fontFamily: sc === 'deva' ? 'var(--font-display)' : skf,
                }}
              >
                {toScript(subj.sk, sc)}
              </span>
              <span className={cn('hidden text-[11px] font-medium whitespace-nowrap xl:inline', lapis ? 'text-white/80' : 'text-ink/75')}>
                “{subjectLabel(lang, subj)}”
              </span>
            </span>

            <div role="group" aria-label={t('dock.who')} className={segCls}>
              {PERSONS.map((p) => {
                const on = p.id === per
                return (
                  <button
                    key={p.id}
                    aria-pressed={on}
                    onClick={(e) => p.id !== per && set({ per: p.id }, { x: e.clientX, y: e.clientY })}
                    className={cn(btnBase, on ? btnOn : btnIdle)}
                  >
                    <span className="whitespace-nowrap">{t(`per.${p.id}`)}</span>
                  </button>
                )
              })}
            </div>

            <div role="group" aria-label={t('dock.gender')} className={segCls} style={{ opacity: genderMatters ? 1 : 0.65 }}>
              {GENDERS.map((g) => (
                <button key={g.id} aria-pressed={g.id === gen} onClick={() => set({ gen: g.id })} className={cn(btnBase, g.id === gen ? btnOn : btnIdle)}>
                  <span className="whitespace-nowrap">{t(`gen.${g.id}`)}</span>
                </button>
              ))}
            </div>

            <div role="group" aria-label={t('dock.howMany')} className={segCls}>
              {NUMS.map((n) => (
                <button key={n.id} aria-pressed={n.id === num} onClick={() => set({ num: n.id })} className={cn(btnBase, n.id === num ? btnOn : btnIdle)}>
                  <span className="whitespace-nowrap">{t(`num.${n.id}`)}</span>
                </button>
              ))}
            </div>
          </div>

          <div role="group" aria-label={t('dock.when')} className={segCls}>
            {WHENS.map((x) => (
              <button key={x.id} aria-pressed={x.id === when} onClick={() => set({ when: x.id })} className={cn(btnBase, x.id === when ? btnOn : btnIdle)}>
                <span className="whitespace-nowrap">{t(`when.${x.id}`)}</span>
                <span className="hidden text-[10.5px] opacity-75 2xl:inline" style={{ fontFamily: skf }}>{toScript(x.name, sc)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
