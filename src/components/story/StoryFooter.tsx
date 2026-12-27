'use client'
import type { RefObject } from 'react'
import { NUMS, subject, toScript, type Num } from '@/lib/grammar'
import { subjectLabel } from '@/lib/i18n'
import { useSamvada } from '@/components/samvada/state'
import { cn } from '@/lib/utils'
import { STORY_COPY } from './storyI18n'
import type {
  ConvModeSelection,
  KrdantaKey,
  LyutAgent,
  StoryExprId,
  StoryGender,
  StoryPerson,
  StoryVerbKey,
  StoryWhen,
} from './storyData'
import { lyutAgentSa, passiveAgentSa } from './storyData'
import { KRDANTA_LIST, suffixFor, VERB_SPECS, getControlCapabilities, type StoryAvailability, type SubjectKind } from './storyKrdanta'

type Props = {
  visible: boolean
  activeVerbKey: StoryVerbKey | null
  /** The mango is the subject in some scenes: no person or gender to choose. */
  subjectKind?: SubjectKind
  per: StoryPerson
  num: Num
  gen: StoryGender
  when: StoryWhen
  onChange: (patch: Partial<{ per: StoryPerson; num: Num; gen: StoryGender; when: StoryWhen }>) => void
  disabledWhens?: StoryWhen[]
  moreOpen: boolean
  onToggleMore: () => void
  conv: ConvModeSelection
  onChangeConv: (next: ConvModeSelection) => void
  availability: StoryAvailability
  containerRef?: RefObject<HTMLDivElement | null>
}

const CONV_WHENS: { id: StoryWhen; sa: string }[] = [
  { id: 'lat', sa: 'लट्' },
  { id: 'lan', sa: 'लङ्' },
  { id: 'lrt', sa: 'लृट्' },
  { id: 'lot', sa: 'लोट्' },
  { id: 'vidhi', sa: 'विधिलिङ्' },
]

const GEN_OPTS: { id: StoryGender; labelKey: string }[] = [
  { id: 'm', labelKey: 'gen.m' },
  { id: 'f', labelKey: 'gen.f' },
  { id: 'n', labelKey: 'neut.' },
]

const PARTICIPLE_IDS: KrdantaKey[] = ['doing', 'being-done', 'done', 'has-done', 'going-to-do']
const OBLIGATION_IDS: KrdantaKey[] = ['must-do', 'should-do', 'to-be-done']

const EXPR_OPTS: { id: StoryExprId; label: string; sa: string }[] = [
  { id: 'wants', label: 'Wants to do', sa: 'तुमुन् + इष्' },
  { id: 'can', label: 'Can do', sa: 'तुमुन् + शक्' },
  { id: 'repeatedly', label: 'Repeatedly', sa: 'पुनः पुनः' },
  { id: 'while', label: 'While doing', sa: 'शतृ' },
  { id: 'while-seeing', label: 'While looking', sa: 'शतृ' },
  { id: 'after-seeing', label: 'After seeing', sa: 'क्त्वा' },
]

/** मया आम्रस्य ग्रहणम् "by me", but मम हसनम् "my": the case follows the root (2.3.65, 2.3.66). */
const LYUT_AGENTS: { id: Exclude<LyutAgent, 'none'>; by: string; of: string }[] = [
  { id: 'me', by: 'by me', of: 'my' },
  { id: 'you', by: 'by you', of: 'your' },
  { id: 'him', by: 'by him', of: 'his' },
  { id: 'her', by: 'by her', of: 'her' },
  { id: 'us', by: 'by us', of: 'our' },
]

/**
 * Reorganized conversational Sanskrit toolbar with dynamic control enabling/disabling
 * and progressive disclosure across Form, Voice, Participles, Verbal Expressions,
 * Nominal Forms, and Conversational Expressions.
 */
export function StoryFooter({
  visible,
  activeVerbKey,
  subjectKind,
  per,
  num,
  gen,
  when,
  onChange,
  disabledWhens = [],
  moreOpen,
  onToggleMore,
  conv,
  onChangeConv,
  availability,
  containerRef,
}: Props) {
  const { t, lang, sc } = useSamvada()
  const copy = STORY_COPY[lang]
  const caps = getControlCapabilities(activeVerbKey, conv, per, subjectKind)
  const subj = subject(per, num, gen === 'n' ? 'm' : gen)
  const subjDeva = per === 'p' && gen === 'n' ? ['तत्', 'ते', 'तानि'][num] : subj.sk
  const skf = `var(--font-sk-${sc})`

  const personOpts: { id: StoryPerson; label: string }[] = [
    { id: 'u', label: copy.personSingle },
    { id: 'm', label: t('per.m') },
    { id: 'p', label: t('per.p') },
  ]

  const afterSeeing = activeVerbKey === 'has' && conv.expr === 'after-seeing'
  const isObligation = conv.krdanta ? OBLIGATION_IDS.includes(conv.krdanta) : false
  const hasMoreActive =
    conv.family !== 'mula' || conv.voice !== 'kartari' || !!conv.expr || !!conv.krdanta

  const segCls = 'inline-flex flex-none items-center overflow-hidden rounded-[5px] border border-white/18 bg-black/25'
  const btnBase = cn(
    'flex min-h-8 shrink-0 items-center justify-center gap-1 border-r border-white/12 last:border-r-0 transition-all duration-150 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-[#FFFAEA]',
    lang === 'en' ? 'px-2 text-[11.5px] font-mono tracking-wide' : 'px-2 text-[11.5px] font-sans tracking-normal',
  )
  const onCls = 'bg-[#FFFAEA] text-[#0B0A09] font-semibold'
  const offCls = 'text-white/75 hover:bg-white/10 hover:text-white'
  const goldOn = 'bg-[#C8A86B] text-[#0B0A09] font-semibold'
  const secLabel = 'font-mono text-[9.5px] tracking-[0.1em] text-[#C8A86B] uppercase shrink-0'

  // Action noun: who does it. Passive: the person controls already say who, so only whether to name them.
  const passivePicker = !conv.krdanta
  const instrumental = passivePicker || (!!activeVerbKey && VERB_SPECS[activeVerbKey].transitive)
  const agentOptions: { id: LyutAgent | undefined; label: string; sa?: string }[] = [
    { id: 'none', label: 'No agent' },
    ...(passivePicker
      ? [{ id: undefined, label: 'With agent', sa: conv.lyutAgent === 'none' ? undefined : passiveAgentSa({ per, num, gen }) }]
      : activeVerbKey
        ? LYUT_AGENTS.map((a) => ({ id: a.id, label: instrumental ? a.by : a.of, sa: lyutAgentSa(activeVerbKey, a.id) }))
        : []),
  ]
  const unavailable = (id: string) => {
    if (!activeVerbKey) return 'This scene has no verb.'
    if (id === 'bhave' && conv.family === 'nic') return 'A causative is transitive here, so भावे does not apply.'
    if (id === 'being-done' || (id === 'karmani' && conv.family === 'mula' && !VERB_SPECS[activeVerbKey].transitive)) return 'This use has no object to promote to subject.'
    if (activeVerbKey === 'pat' || (id === 'karmani' && !VERB_SPECS[activeVerbKey].transitive)) return 'This scene lacks the participants for that reading.'
    if (id === 'bhave' && VERB_SPECS[activeVerbKey].transitive) return 'This use takes an object, so भावे does not apply.'
    return 'Forms for this combination are not implemented yet.'
  }
  const metaOf = (id: KrdantaKey) => KRDANTA_LIST.find((x) => x.id === id)!
  const isKrdDisabled = (id: KrdantaKey) =>
    availability.disabledKrdantas.includes(id)

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={t('dock.region')}
      aria-hidden={!visible}
      className={cn(
        'fixed inset-x-0 bottom-0 z-30 border-t border-white/15 bg-[#07111A]/88 px-3 py-2 text-[#F7F5F0] backdrop-blur-md transition-all duration-300 sm:px-6',
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-full opacity-0',
      )}
    >
      <div className="mx-auto flex max-w-[1360px] flex-col gap-1.5">
        {/* Minimal 1-row mobile dock: Who + When only */}
        <div className="flex flex-nowrap items-center justify-between gap-2 overflow-x-auto sm:hidden">
          <div
            role="group"
            aria-label={t('dock.who')}
            className={segCls}
            style={{ opacity: caps.enablePerson ? 1 : 0.38 }}
          >
            {personOpts.map((o) => (
              <button
                key={o.id}
                type="button"
                tabIndex={visible && caps.enablePerson ? 0 : -1}
                disabled={!caps.enablePerson}
                aria-pressed={caps.enablePerson && per === o.id}
                onClick={() => onChange({ per: o.id })}
                className={cn(btnBase, caps.enablePerson && per === o.id ? onCls : offCls, !caps.enablePerson && 'cursor-not-allowed')}
              >
                {o.label}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label={t('dock.when')}
            className={segCls}
            style={{ opacity: caps.enableLakara ? 1 : 0.38 }}
          >
            {(['lat', 'lan', 'lrt'] as const).map((wId) => {
              const label = wId === 'lat' ? 'now' : wId === 'lan' ? 'past' : 'future'
              const disabled = !caps.enableLakara || disabledWhens.includes(wId)
              return (
                <button
                  key={wId}
                  type="button"
                  tabIndex={visible && !disabled ? 0 : -1}
                  disabled={disabled}
                  aria-pressed={caps.enableLakara && when === wId}
                  onClick={() => onChange({ when: wId })}
                  className={cn(btnBase, caps.enableLakara && when === wId ? onCls : offCls, disabled && 'cursor-not-allowed opacity-35')}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Full desktop dock (hidden on mobile) */}
        <div className="hidden sm:flex sm:flex-col sm:gap-1.5">
        {/* Progressive Disclosure Panel */}
        <div
          aria-hidden={!moreOpen}
          className={cn(
            'grid transition-[grid-template-rows,opacity] duration-250 ease-out',
            moreOpen ? 'grid-rows-[1fr] opacity-100' : 'pointer-events-none grid-rows-[0fr] opacity-0',
          )}
        >
          <div className="max-h-[52dvh] overflow-y-auto overflow-x-hidden">
            <div className="flex flex-col gap-2 border-b border-white/10 pb-2">
              {/* Row 1: FORM · धातुरूपम् & VOICE · प्रयोगः & CONVERSATIONAL EXPRESSIONS */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={secLabel}>Form · {toScript('धातुरूपम्', sc)}</span>
                  <div role="group" aria-label="Form" className={segCls}>
                    <button
                      type="button"
                      tabIndex={visible && moreOpen ? 0 : -1}
                      aria-pressed={conv.family === 'mula' && !conv.expr && !conv.krdanta}
                      onClick={() => onChangeConv({ family: 'mula', voice: conv.voice })}
                      className={cn(btnBase, conv.family === 'mula' && !conv.expr && !conv.krdanta ? goldOn : offCls)}
                    >
                      <span>Basic</span>
                      <span className="hidden opacity-75 sm:inline" style={{ fontFamily: skf }}>{toScript('मूल', sc)}</span>
                    </button>
                    <button
                      type="button"
                      tabIndex={visible && moreOpen ? 0 : -1}
                      disabled={!availability.hasNic}
                      title={!availability.hasNic ? unavailable('nic') : undefined}
                      aria-pressed={conv.family === 'nic'}
                      onClick={() =>
                        onChangeConv({
                          family: conv.family === 'nic' ? 'mula' : 'nic',
                          voice: conv.voice,
                        })
                      }
                      className={cn(btnBase, conv.family === 'nic' ? goldOn : offCls, !availability.hasNic && 'cursor-not-allowed opacity-30')}
                    >
                      <span>Causative</span>
                      <span className="hidden opacity-75 sm:inline" style={{ fontFamily: skf }}>{toScript('णिच्', sc)}</span>
                    </button>
                  </div>

                  <span className={secLabel}>Voice · {toScript('प्रयोगः', sc)}</span>
                  <div role="group" aria-label="Voice" className={segCls}>
                    {(
                      [
                        ['kartari', 'Active', 'कर्तरि', availability.hasFinite],
                        ['karmani', 'Passive', 'कर्मणि', availability.hasKarmani],
                        ['bhave', 'Impersonal', 'भावे', availability.hasBhave],
                      ] as const
                    ).map(([vId, label, sa, ok]) => {
                      const on = (!conv.expr || afterSeeing) && !conv.krdanta && conv.voice === vId
                      return (
                        <button
                          key={vId}
                          type="button"
                          tabIndex={visible && moreOpen ? 0 : -1}
                          disabled={!ok}
                          title={!ok ? unavailable(vId) : undefined}
                          aria-pressed={on}
                          onClick={() => onChangeConv({ family: conv.family, voice: vId, expr: afterSeeing ? 'after-seeing' : undefined })}
                          className={cn(btnBase, on ? goldOn : offCls, !ok && 'cursor-not-allowed opacity-30')}
                        >
                          <span>{label}</span>
                          <span className="hidden opacity-75 md:inline" style={{ fontFamily: skf }}>{toScript(sa, sc)}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={secLabel}>Express</span>
                  <div role="group" aria-label="Conversational expressions" className={segCls}>
                    {EXPR_OPTS.map((ex) => {
                      if (ex.id === 'while-seeing' && activeVerbKey !== 'has') return null
                      if (ex.id === 'after-seeing' && activeVerbKey !== 'has' && activeVerbKey !== 'drish') return null
                      const on = conv.expr === ex.id
                      const disabled = availability.disabledExprs.includes(ex.id)
                      return (
                        <button
                          key={ex.id}
                          type="button"
                          tabIndex={visible && moreOpen ? 0 : -1}
                          disabled={disabled} title={disabled ? unavailable(ex.id) : undefined}
                          aria-pressed={on}
                          onClick={() =>
                            onChangeConv({
                              family: 'mula',
                              voice: ex.id === 'after-seeing' && activeVerbKey === 'has' && conv.voice === 'bhave' ? 'bhave' : 'kartari',
                              expr: on ? undefined : ex.id,
                            })
                          }
                          className={cn(btnBase, on ? goldOn : offCls, disabled && 'cursor-not-allowed opacity-30')}
                        >
                          <span>{ex.id === 'while' && activeVerbKey === 'drish' ? 'While looking' : ex.label}</span>
                          <span className="hidden opacity-75 xl:inline" style={{ fontFamily: skf }}>{toScript(ex.sa, sc)}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* Row 2: PARTICIPLES · VERBAL EXPRESSIONS · NOMINAL FORMS */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                <div className="flex flex-wrap items-center gap-1">
                  <span className={secLabel}>Participles · {toScript('कृदन्ताः', sc)}</span>
                  {PARTICIPLE_IDS.map((id) => {
                    const k = metaOf(id)
                    const disabled = isKrdDisabled(id)
                    const on = !disabled && conv.krdanta === id
                    return (
                      <button
                        key={id}
                        type="button"
                        tabIndex={visible && moreOpen ? 0 : -1}
                        disabled={disabled}
                        aria-pressed={on}
                        title={disabled ? unavailable(id) : id === 'done' && activeVerbKey === 'has' ? 'Valid active क्त, uncommon in conversation.' : k.example}
                        onClick={() =>
                          onChangeConv({
                            family: 'mula',
                            voice: 'kartari',
                            krdanta: on ? undefined : id,
                          })
                        }
                        className={cn(
                          'inline-flex min-h-7 items-center gap-1 rounded-[4px] border px-2 py-0.5 text-[11px] transition-all duration-150 active:scale-[0.96]',
                          on ? 'border-[#C8A86B] bg-[#C8A86B] text-[#0B0A09] font-semibold' : 'border-white/15 bg-black/25 text-white/80 hover:border-white/35',
                          disabled && 'cursor-not-allowed opacity-30',
                        )}
                      >
                        <span>{k.label}</span>
                        <span className="text-[10px] opacity-70" style={{ fontFamily: skf }}>{toScript(suffixFor(activeVerbKey, k), sc)}</span>
                      </button>
                    )
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-1">
                  <span className={secLabel}>Verbal</span>
                  {(['having-done', 'to-do'] as KrdantaKey[]).map((id) => {
                    const k = metaOf(id)
                    const disabled = isKrdDisabled(id)
                    const on = !disabled && conv.krdanta === id
                    return (
                      <button
                        key={id}
                        type="button"
                        tabIndex={visible && moreOpen ? 0 : -1}
                        disabled={disabled} title={disabled ? unavailable(id) : undefined}
                        aria-pressed={on}
                        onClick={() =>
                          onChangeConv({
                            family: 'mula',
                            voice: 'kartari',
                            krdanta: on ? undefined : id,
                          })
                        }
                        className={cn(
                          'inline-flex min-h-7 items-center gap-1 rounded-[4px] border px-2 py-0.5 text-[11px] transition-all duration-150 active:scale-[0.96]',
                          on ? 'border-[#C8A86B] bg-[#C8A86B] text-[#0B0A09] font-semibold' : 'border-white/15 bg-black/25 text-white/80 hover:border-white/35',
                          disabled && 'cursor-not-allowed opacity-30',
                        )}
                      >
                        <span>{k.label}</span>
                        <span className="text-[10px] opacity-70" style={{ fontFamily: skf }}>{toScript(suffixFor(activeVerbKey, k), sc)}</span>
                      </button>
                    )
                  })}

                  <button
                    type="button"
                    tabIndex={visible && moreOpen ? 0 : -1}
                    disabled={isKrdDisabled('must-do')}
                    title={isKrdDisabled('must-do') ? unavailable('must-do') : undefined}
                    aria-pressed={isObligation}
                    onClick={() =>
                      onChangeConv({
                        family: 'mula',
                        voice: 'kartari',
                        krdanta: isObligation ? undefined : 'must-do',
                      })
                    }
                    className={cn(
                      'inline-flex min-h-7 items-center gap-1 rounded-[4px] border px-2 py-0.5 text-[11px] transition-all duration-150 active:scale-[0.96]',
                      isObligation ? 'border-[#C8A86B] bg-[#C8A86B] text-[#0B0A09] font-semibold' : 'border-white/15 bg-black/25 text-white/80 hover:border-white/35',
                      isKrdDisabled('must-do') && 'cursor-not-allowed opacity-30',
                    )}
                  >
                    <span>Obligation</span>
                    <span className="text-[10px] opacity-70" style={{ fontFamily: skf }}>{toScript('कृत्य', sc)}</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1">
                  <span className={secLabel}>Nominal</span>
                  {(['doer', 'act-of-doing'] as KrdantaKey[]).map((id) => {
                    const k = metaOf(id)
                    const disabled = isKrdDisabled(id)
                    const on = !disabled && conv.krdanta === id
                    return (
                      <button
                        key={id}
                        type="button"
                        tabIndex={visible && moreOpen ? 0 : -1}
                        disabled={disabled} title={disabled ? unavailable(id) : undefined}
                        aria-pressed={on}
                        onClick={() =>
                          onChangeConv({
                            family: 'mula',
                            voice: 'kartari',
                            krdanta: on ? undefined : id,
                            lyutAgent: id === 'act-of-doing' ? (conv.lyutAgent ?? 'none') : undefined,
                          })
                        }
                        className={cn(
                          'inline-flex min-h-7 items-center gap-1 rounded-[4px] border px-2 py-0.5 text-[11px] transition-all duration-150 active:scale-[0.96]',
                          on ? 'border-[#C8A86B] bg-[#C8A86B] text-[#0B0A09] font-semibold' : 'border-white/15 bg-black/25 text-white/80 hover:border-white/35',
                          disabled && 'cursor-not-allowed opacity-30',
                        )}
                      >
                        <span>{id === 'doer' ? 'Agent noun' : 'Action noun'}</span>
                        <span className="text-[10px] opacity-70" style={{ fontFamily: skf }}>{toScript(suffixFor(activeVerbKey, k), sc)}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Sub-disclosure: Obligation alternatives (तव्यत् / अनीयर् / यत्-ण्यत्) */}
              {isObligation && (
                <div className="flex flex-wrap items-center gap-1.5 pl-1">
                  <span className={secLabel}>Obligation form</span>
                  <div role="group" aria-label="Obligation alternatives" className={segCls}>
                    {OBLIGATION_IDS.map((id) => {
                      const k = metaOf(id)
                      const disabled = isKrdDisabled(id)
                      const on = conv.krdanta === id
                      return (
                        <button
                          key={id}
                          type="button"
                          tabIndex={visible && moreOpen ? 0 : -1}
                          disabled={disabled} title={disabled ? unavailable(id) : undefined}
                          aria-pressed={on}
                          onClick={() => onChangeConv({ family: 'mula', voice: 'kartari', krdanta: id })}
                          className={cn(btnBase, on ? goldOn : offCls, disabled && 'cursor-not-allowed opacity-30')}
                        >
                          <span>{k.label}</span>
                          <span className="opacity-75" style={{ fontFamily: skf }}>{toScript(suffixFor(activeVerbKey, k), sc)}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Sub-disclosure: Action noun optional explicit agent */}
              {caps.enableAgentPicker && (
                <div className="flex flex-wrap items-center gap-1.5 pl-1">
                  <span className={secLabel}>Explicit agent ({toScript(instrumental ? 'तृतीया' : 'षष्ठी', sc)})</span>
                  <div role="group" aria-label={passivePicker ? 'Passive agent' : 'Action noun agent'} className={segCls}>
                    {agentOptions.map((a) => {
                      const on = passivePicker ? conv.lyutAgent === a.id : (conv.lyutAgent ?? 'none') === a.id
                      return (
                        <button
                          key={a.label}
                          type="button"
                          tabIndex={visible && moreOpen ? 0 : -1}
                          aria-pressed={on}
                          onClick={() => onChangeConv({ ...conv, lyutAgent: a.id })}
                          className={cn(btnBase, on ? goldOn : offCls)}
                        >
                          <span>{a.label}</span>
                          {a.sa && (
                            <span className="hidden opacity-75 sm:inline" style={{ fontFamily: skf }}>{toScript(a.sa, sc)}</span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Conversational Dock Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {/* Live Sanskrit subject preview */}
            <span aria-live="polite" className="hidden items-baseline gap-1.5 pr-1 sm:flex">
              <span
                key={`${subjDeva}-${sc}`}
                className={cn('ending text-[19px] leading-none font-bold text-[#F07A57]', !caps.enablePerson && 'invisible')}
                style={{ fontFamily: skf }}
                lang="sa"
              >
                {toScript(subjDeva, sc)}
              </span>
              <span className={cn('hidden text-[11px] text-white/70 xl:inline', !caps.enablePerson && 'invisible')}>
                “{per === 'p' && gen === 'n' ? 'it' : subjectLabel(lang, subj)}”
              </span>
            </span>

            <div
              role="group"
              aria-label={t('dock.who')}
              className={segCls}
              style={{ opacity: caps.enablePerson ? 1 : 0.38 }}
            >
              {personOpts.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  tabIndex={visible && caps.enablePerson ? 0 : -1}
                  disabled={!caps.enablePerson}
                  aria-pressed={caps.enablePerson && per === o.id}
                  onClick={() => onChange({ per: o.id })}
                  className={cn(btnBase, caps.enablePerson && per === o.id ? onCls : offCls, !caps.enablePerson && 'cursor-not-allowed')}
                >
                  {o.label}
                </button>
              ))}
            </div>

            <div
              role="group"
              aria-label={t('dock.gender')}
              className={segCls}
              style={{ opacity: caps.enableGender ? 1 : 0.38 }}
            >
              {GEN_OPTS.map((g) => {
                const disabled = !caps.enableGender || (g.id === 'n' && per !== 'p')
                return (
                  <button
                    key={g.id}
                    type="button"
                    tabIndex={visible && !disabled ? 0 : -1}
                    disabled={disabled}
                    aria-pressed={caps.enableGender && gen === g.id}
                    onClick={() => onChange({ gen: g.id })}
                    className={cn(btnBase, caps.enableGender && gen === g.id ? onCls : offCls, disabled && 'cursor-not-allowed opacity-40')}
                  >
                    {g.id === 'n' ? 'neut.' : t(g.labelKey as 'gen.m' | 'gen.f')}
                  </button>
                )
              })}
            </div>

            <div
              role="group"
              aria-label={t('dock.howMany')}
              className={segCls}
              style={{ opacity: caps.enableNumber ? 1 : 0.38 }}
            >
              {NUMS.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  tabIndex={visible && caps.enableNumber ? 0 : -1}
                  disabled={!caps.enableNumber}
                  aria-pressed={caps.enableNumber && num === n.id}
                  onClick={() => onChange({ num: n.id })}
                  className={cn(btnBase, caps.enableNumber && num === n.id ? onCls : offCls, !caps.enableNumber && 'cursor-not-allowed')}
                >
                  {t(`num.${n.id}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label={t('dock.when')}
              className={segCls}
              style={{ opacity: caps.enableLakara ? 1 : 0.38 }}
            >
              {CONV_WHENS.map((w) => {
                const disabled = !caps.enableLakara || disabledWhens.includes(w.id)
                const on = caps.enableLakara && when === w.id
                return (
                  <button
                    key={w.id}
                    type="button"
                    tabIndex={visible && !disabled ? 0 : -1}
                    disabled={disabled}
                    aria-pressed={on}
                    onClick={() => onChange({ when: w.id })}
                    className={cn(btnBase, on ? onCls : offCls, disabled && 'cursor-not-allowed opacity-40')}
                  >
                    <span>{t(`when.${w.id}`)}</span>
                    <span className="hidden text-[10px] opacity-70 2xl:inline" style={{ fontFamily: skf }}>
                      {toScript(w.sa, sc)}
                    </span>
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              tabIndex={visible ? 0 : -1}
              aria-pressed={moreOpen}
              onClick={onToggleMore}
              className={cn(
                'min-h-8 rounded-[5px] border px-2.5 font-mono text-[11px] font-semibold tracking-[0.06em] uppercase transition-all duration-150 active:scale-[0.96]',
                moreOpen || hasMoreActive
                  ? 'border-[#C8A86B] bg-[#C8A86B] text-[#0B0A09]'
                  : 'border-white/20 bg-black/25 text-[#C8A86B] hover:border-[#C8A86B]/70',
              )}
            >
              {moreOpen ? 'Less ▾' : hasMoreActive ? 'Forms ✓' : 'More ▴'}
            </button>
          </div>
        </div>
        </div>
      </div>
    </div>
  )
}
