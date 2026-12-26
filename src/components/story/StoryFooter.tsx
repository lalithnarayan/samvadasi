'use client'
import type { Gender, Num } from '@/lib/grammar'
import { useSamvada } from '@/components/samvada/state'
import { cn } from '@/lib/utils'
import { STORY_COPY } from './storyI18n'
import type { StoryPerson, StoryWhen } from './storyData'

type Props = {
  visible: boolean
  per: StoryPerson
  num: Num
  gen: Gender
  when: StoryWhen
  onChange: (patch: Partial<{ per: StoryPerson; num: Num; gen: Gender; when: StoryWhen }>) => void
  disabledWhens?: StoryWhen[]
}

const NUM_IDS: Num[] = [0, 1, 2]
const GEN_IDS: Gender[] = ['m', 'f']
const WHEN_IDS: StoryWhen[] = ['lan', 'lat', 'lrt']

/**
 * Ultra-slim editorial hairline footer visible only in Steps 2–7.
 * Reuses existing localized labels via `t(...)` and shows masc/fem only for `he · she`.
 */
export function StoryFooter({ visible, per, num, gen, when, onChange, disabledWhens = [] }: Props) {
  const { t, lang } = useSamvada()
  const copy = STORY_COPY[lang]
  const personOpts: { id: StoryPerson; label: string }[] = [
    { id: 'u', label: copy.personSingle },
    { id: 'm', label: t('per.m') },
    { id: 'p', label: t('per.p') },
  ]

  const group = 'inline-flex flex-wrap items-center gap-0.5'
  const btn = cn(
    'min-h-8 whitespace-nowrap rounded-full px-2.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-[#FFFAEA]',
    lang === 'en' ? 'font-mono tracking-wide' : 'font-sans tracking-normal',
  )
  const onCls = 'bg-[#FFFAEA] text-[#0B0A09] font-semibold'
  const offCls = 'text-white/75 hover:bg-white/10 hover:text-white'

  return (
    <div
      role="region"
      aria-label={t('dock.region')}
      aria-hidden={!visible}
      className={cn(
        'fixed inset-x-0 bottom-0 z-30 border-t border-white/15 bg-[#07111A]/70 px-3 py-2 backdrop-blur-md transition-all duration-300 sm:px-8',
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-full opacity-0',
      )}
    >
      <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-center gap-x-4 gap-y-1.5 sm:justify-between">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <div role="group" aria-label={t('dock.who')} className={group}>
            {personOpts.map((o) => (
              <button
                key={o.id}
                type="button"
                tabIndex={visible ? 0 : -1}
                aria-pressed={per === o.id}
                onClick={() => onChange({ per: o.id })}
                className={cn(btn, per === o.id ? onCls : offCls)}
              >
                {o.label}
              </button>
            ))}
          </div>

          {per === 'p' && (
            <>
              <span aria-hidden className="h-3.5 w-px bg-white/20" />
              <div role="group" aria-label={t('dock.gender')} className={group}>
                {GEN_IDS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    tabIndex={visible ? 0 : -1}
                    aria-pressed={gen === g}
                    onClick={() => onChange({ gen: g })}
                    className={cn(btn, gen === g ? onCls : offCls)}
                  >
                    {t(`gen.${g}`)}
                  </button>
                ))}
              </div>
            </>
          )}

          <span aria-hidden className="h-3.5 w-px bg-white/20" />
          <div role="group" aria-label={t('dock.howMany')} className={group}>
            {NUM_IDS.map((n) => (
              <button
                key={n}
                type="button"
                tabIndex={visible ? 0 : -1}
                aria-pressed={num === n}
                onClick={() => onChange({ num: n })}
                className={cn(btn, num === n ? onCls : offCls)}
              >
                {t(`num.${n}`)}
              </button>
            ))}
          </div>
        </div>

        <div role="group" aria-label={t('dock.when')} className={group}>
          {WHEN_IDS.map((w) => {
            const disabled = disabledWhens.includes(w)
            const label = w === 'lan' ? (lang === 'en' ? 'past' : t('when.lan')) : t(`when.${w}`)
            return (
              <button
                key={w}
                type="button"
                tabIndex={visible ? 0 : -1}
                disabled={disabled}
                aria-pressed={when === w}
                onClick={() => onChange({ when: w })}
                className={cn(btn, when === w ? onCls : offCls, disabled && 'cursor-not-allowed opacity-30')}
              >
                {label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
