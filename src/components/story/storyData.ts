import { viewingScene, viewedGender, finiteRoles, sceneReading } from './storyRoles'
import { cellFor, familyView, subject, type Cell, type DhatuLite, type Gender, type Num, type PersonId } from '@/lib/grammar'
import type { Lang } from '@/lib/i18n'
import { localizedAdjGloss, localizedPairedGloss, localizedStoryGloss } from './storyI18n'
import {
  VERB_SPECS,
  joinWithAnusvara,
  isKrdantaSupported,
  isVoiceSupported,
  normalizeSelection,
  resolveKrdantaForm,
  storyAvailability,
  type KrdantaKey,
  type StoryExprId,
  type StoryFamily,
  type StoryGender,
  type StorySelection,
  type StoryVoice,
} from './storyKrdanta'

export type StoryPerson = Extract<PersonId, 'u' | 'm' | 'p'>
export type StoryWhen = 'lat' | 'lan' | 'lrt' | 'lot' | 'vidhi'
export type LyutAgent = 'none' | 'me' | 'you' | 'him' | 'her' | 'us'
export type OutputKind = 'sentence' | 'phrase' | 'noun'
export type TokenRole = 'actor' | 'object' | 'recipient' | 'modifier' | 'aux' | 'predicate'
export type CanonicalToken = {
  deva: string
  role: TokenRole
  grammar: string
  stemDeva?: string
  endDeva?: string
}
export type GeneratedOutput = {
  reading?: ReturnType<typeof sceneReading>
  kind: OutputKind
  category: string
  tokens: CanonicalToken[]
  fullDeva: string
  en: string
}
export type ConvModeSelection = {
  family: StoryFamily
  voice: StoryVoice
  expr?: StoryExprId
  krdanta?: KrdantaKey
  lyutAgent?: LyutAgent
}
/** Drop any choice the current root cannot take, so a disabled button never shapes the sentence. */
export function sanitizeConv(verbKey: StoryVerbKey | null, dhatu: DhatuLite | null, conv: ConvModeSelection): ConvModeSelection {
  const a = storyAvailability(verbKey, dhatu, conv.family)
  if (!a.hasFinite) return { family: 'mula', voice: 'kartari' }
  return {
    ...conv,
    family: conv.family === 'nic' && !a.hasNic ? 'mula' : conv.family,
    voice: (conv.voice === 'karmani' && !a.hasKarmani) || (conv.voice === 'bhave' && !a.hasBhave) ? 'kartari' : conv.voice,
    expr: conv.expr && a.disabledExprs.includes(conv.expr) ? undefined : conv.expr,
    krdanta: conv.krdanta && a.disabledKrdantas.includes(conv.krdanta) ? undefined : conv.krdanta,
  }
}
export type { KrdantaKey, StoryExprId, StoryFamily, StoryGender, StoryVoice }

export type StoryVerbKey =
  | 'khad'
  | 'pat'
  | 'stha'
  | 'pracch'
  | 'upavish'
  | 'has'
  | 'da'
  | 'grah'
  | 'vad'
  | 'drish'
  | 'kship'

export type Couple1Action = 'talk' | 'look' | 'fall' | 'catch' | 'eat' | 'give' | 'throw'

export type ActiveVideo =
  | 'top'
  | 'front'
  | 'fall'
  | 'give'
  | 'eat-loop'
  | 'couple-transition'
  | 'blue'
  | 'pavillion-transition'
  | 'pavillion'

export type ClipSpec = {
  video: 'front' | 'fall' | 'give' | 'eat-loop'
  start: number
  end: number
  targetP: number
}

export const STORY_SLUGS: Record<StoryVerbKey, string> = {
  khad: '01.0051',
  pat: '01.0979',
  stha: '01.1077',
  pracch: '06.0149',
  upavish: '06.0160-upa',
  has: '01.0822',
  da: '03.0010',
  grah: '09.0071',
  vad: '01.1164',
  drish: '01.1143',
  kship: '06.0005',
}

export const ACTION_TO_VERB: Record<Couple1Action, StoryVerbKey> = {
  talk: 'vad',
  look: 'drish',
  fall: 'pat',
  catch: 'grah',
  eat: 'khad',
  give: 'da',
  throw: 'kship',
}

export const COUPLE1_ACTIONS: { id: Couple1Action; root: string; targetP: number }[] = [
  { id: 'talk', root: 'वद्', targetP: 0.17 },
  { id: 'look', root: 'दृश्', targetP: 0.21 },
  { id: 'fall', root: 'पत्', targetP: 0.27 },
  { id: 'catch', root: 'ग्रह्', targetP: 0.325 },
  { id: 'eat', root: 'खाद्', targetP: 0.52 },
  { id: 'give', root: 'दा', targetP: 0.42 },
  { id: 'throw', root: 'क्षिप्', targetP: 0.56 },
]

export type Couple2Pick =
  | 'stand'
  | 'ask'
  | 'praise'
  | 'sit'
  | 'smile'
  | 'adj-happy'
  | 'adj-calm'
  | 'adj-joyful'

export const COUPLE2_ITEMS: {
  id: Couple2Pick
  kind: 'verb' | 'adj'
  root: string
  verbKey?: StoryVerbKey
  adjKey?: 'happy' | 'calm' | 'joyful'
  defaultPer: StoryPerson
  defaultNum: Num
  defaultGen: Gender
}[] = [
  { id: 'stand', kind: 'verb', root: 'स्था', verbKey: 'stha', defaultPer: 'p', defaultNum: 0, defaultGen: 'f' },
  { id: 'ask', kind: 'verb', root: 'प्रच्छ्', verbKey: 'pracch', defaultPer: 'p', defaultNum: 0, defaultGen: 'f' },
  { id: 'praise', kind: 'verb', root: 'प्रशंस्', defaultPer: 'p', defaultNum: 0, defaultGen: 'f' },
  { id: 'sit', kind: 'verb', root: 'उपविश्', verbKey: 'upavish', defaultPer: 'p', defaultNum: 0, defaultGen: 'm' },
  { id: 'smile', kind: 'verb', root: 'हस्', verbKey: 'has', defaultPer: 'p', defaultNum: 1, defaultGen: 'm' },
  { id: 'adj-happy', kind: 'adj', root: 'प्रसन्न', adjKey: 'happy', defaultPer: 'p', defaultNum: 0, defaultGen: 'f' },
  { id: 'adj-calm', kind: 'adj', root: 'शान्त', adjKey: 'calm', defaultPer: 'p', defaultNum: 0, defaultGen: 'm' },
  { id: 'adj-joyful', kind: 'adj', root: 'मुदित', adjKey: 'joyful', defaultPer: 'p', defaultNum: 1, defaultGen: 'm' },
]

/** Map scroll progress `p` within Couple 2 (`0.69..0.80`) to a verb or adjective item. */
export function scrollCouple2At(p: number): Couple2Pick {
  if (p < 0.704) return 'stand'
  if (p < 0.718) return 'ask'
  if (p < 0.732) return 'praise'
  if (p < 0.746) return 'sit'
  if (p < 0.762) return 'smile'
  if (p < 0.776) return 'adj-happy'
  if (p < 0.79) return 'adj-calm'
  return 'adj-joyful'
}
export const MAHESHVARA_SUTRAS = [
  'अइउण् ।',
  'ऋऌक् ।',
  'एओङ् ।',
  'ऐऔच् ।',
  'हयवरट् ।',
  'लण् ।',
  'ञमङणनम् ।',
  'झभञ् ।',
  'घढधष् ।',
  'जबगडदश् ।',
  'खफछठथचटतव् ।',
  'कपय् ।',
  'शषसर् ।',
  'हल् ।',
] as const

/** Map scroll progress `p` within Couple 1 (`0.14..0.61`) to the active verb action. */
export function scrollActionAt(p: number): Couple1Action {
  if (p < 0.19) return 'talk'
  if (p < 0.24) return 'look'
  if (p < 0.30) return 'fall'
  if (p < 0.35) return 'catch'
  if (p < 0.40) return 'eat'
  if (p < 0.45) return 'give'
  if (p < 0.485) return 'eat'
  if (p < 0.51) return 'give'
  if (p < 0.54) return 'eat'
  if (p < 0.57) return 'throw'
  return 'talk'
}

/** Return the on-screen actor gender for scroll progress `p` in Couple 1. */
export function scrollGenderAt(p: number, fallback: Gender): Gender {
  if (p >= 0.30 && p < 0.45) return 'f'
  if (p >= 0.45 && p < 0.51) return 'm'
  if (p >= 0.51 && p < 0.57) return 'f'
  return fallback
}

/** Return the video clip, normalized `[start, end]` range, and scroll target for an action + gender. */
export function actionClipSpec(action: Couple1Action, per: StoryPerson, gen: Gender): ClipSpec {
  const isMasc = per === 'p' && gen === 'm'
  switch (action) {
    case 'talk':
      return { video: 'front', start: 0, end: 1, targetP: 0.17 }
    case 'look':
      return { video: 'front', start: 0, end: 1, targetP: 0.21 }
    case 'fall':
      return { video: 'fall', start: 0.0, end: 0.65, targetP: 0.27 }
    case 'catch':
      return { video: 'fall', start: 0.35, end: 1.0, targetP: 0.325 }
    case 'eat':
      return isMasc
        ? { video: 'eat-loop', start: 0.0, end: 0.28, targetP: 0.48 }
        : { video: 'eat-loop', start: 0.5, end: 0.75, targetP: 0.52 }
    case 'give':
      return isMasc
        ? { video: 'eat-loop', start: 0.28, end: 0.5, targetP: 0.495 }
        : { video: 'give', start: 0.28, end: 1.0, targetP: 0.42 }
    case 'throw':
      return { video: 'eat-loop', start: 0.84, end: 0.97, targetP: 0.55 }
  }
}

/** Choose the single active video layer for scroll progress `p` (zero overlapping fades). */
export function resolveActiveVideo(p: number, overrideClip: ClipSpec | null): ActiveVideo {
  if (p < 0.14) return 'top'
  if (p < 0.61) {
    if (overrideClip) return overrideClip.video
    if (p < 0.24) return 'front'
    if (p < 0.35) return 'fall'
    if (p < 0.45) return 'give'
    if (p < 0.57) return 'eat-loop'
    return 'front'
  }
  if (p < 0.69) return 'couple-transition'
  if (p < 0.80) return 'blue'
  if (p < 0.88) return 'pavillion-transition'
  return 'pavillion'
}

const COMBINING_MARK = /[\u0900-\u0903\u093A-\u094F\u0951-\u0957\u0962\u0963\u094D]/

/** Pull back stem boundary so `end` never starts with a Devanagari combining mark (prevents dotted-circle `◌`). */
function safeSplit(stem: string, end: string): { stem: string; end: string } {
  let s = stem
  let e = end
  while (s.length > 0 && (COMBINING_MARK.test(e[0] || '') || s.endsWith('्'))) {
    e = s.slice(-1) + e
    s = s.slice(0, -1)
    while (s.endsWith('्') && s.length > 1) {
      e = s.slice(-2) + e
      s = s.slice(0, -2)
    }
  }
  return { stem: s, end: e }
}

/** Split just the final inflectional ending when `stemOf` returns empty for an irregular verb. */
function splitFallbackEnding(form: string): { stem: string; end: string } {
  const suffixes = ['िष्यन्ति', 'िष्यतः', 'िष्यति', 'िष्यसि', 'िष्यामि', 'न्ति', 'ताम्', 'ामि', 'ामः', 'ावः', 'थः', 'तः', 'मि', 'सि', 'ति', 'त्', 'म्', 'न्', 'ः']
  for (const s of suffixes) {
    if (form.length > s.length + 1 && form.endsWith(s)) {
      return safeSplit(form.slice(0, -s.length), s)
    }
  }
  return safeSplit(form.slice(0, -1), form.slice(-1))
}

export type Couple1AdjKey = 'ripe' | 'sweet' | 'full'

export const COUPLE1_ADJS: { id: Couple1AdjKey; root: string }[] = [
  { id: 'ripe', root: 'पक्व' },
  { id: 'sweet', root: 'मधुर' },
  { id: 'full', root: 'तृप्त' },
]

const ADJ_FORMS: Record<
  'happy' | 'calm' | 'joyful' | Couple1AdjKey,
  { base: string; m: [string, string, string]; f: [string, string, string]; n: [string, string, string] }
> = {
  happy: { base: 'प्रसन्न', m: ['ः', 'ौ', 'ाः'], f: ['ा', 'े', 'ाः'], n: ['म्', 'े', 'ानि'] },
  calm: { base: 'शान्त', m: ['ः', 'ौ', 'ाः'], f: ['ा', 'े', 'ाः'], n: ['म्', 'े', 'ानि'] },
  joyful: { base: 'मुदित', m: ['ः', 'ौ', 'ाः'], f: ['ा', 'े', 'ाः'], n: ['म्', 'े', 'ानि'] },
  ripe: { base: 'पक्व', m: ['ः', 'ौ', 'ाः'], f: ['ा', 'े', 'ाः'], n: ['म्', 'े', 'ानि'] },
  sweet: { base: 'मधुर', m: ['ः', 'ौ', 'ाः'], f: ['ा', 'े', 'ाः'], n: ['म्', 'े', 'ाणि'] },
  full: { base: 'तृप्त', m: ['ः', 'ौ', 'ाः'], f: ['ा', 'े', 'ाः'], n: ['म्', 'े', 'ानि'] },
}

const COPULA_PAST: Record<StoryPerson, [string, string, string]> = {
  u: ['आसम्', 'आस्व', 'आस्म'],
  m: ['आसीः', 'आस्तम्', 'आस्त'],
  p: ['आसीत्', 'आस्ताम्', 'आसन्'],
}

const COPULA_FUT: Record<StoryPerson, [string, string, string]> = {
  u: ['भविष्यामि', 'भविष्यावः', 'भविष्यामः'],
  m: ['भविष्यसि', 'भविष्यथः', 'भविष्यथ'],
  p: ['भविष्यति', 'भविष्यतः', 'भविष्यन्ति'],
}

const COPULA_LOT: Record<StoryPerson, [string, string, string]> = {
  u: ['भवानि', 'भवाव', 'भवाम'],
  m: ['भव', 'भवतम्', 'भवत'],
  p: ['भवतु', 'भवताम्', 'भवन्तु'],
}

const COPULA_VIDHI: Record<StoryPerson, [string, string, string]> = {
  u: ['भवेयम्', 'भवेव', 'भवेम'],
  m: ['भवेः', 'भवेतम्', 'भवेत'],
  p: ['भवेत्', 'भवेताम्', 'भवेयुः'],
}

const WHEN_SA: Record<StoryWhen, string> = {
  lat: 'तिङन्त · लट्',
  lan: 'तिङन्त · लङ्',
  lrt: 'तिङन्त · लृट्',
  lot: 'तिङन्त · लोट्',
  vidhi: 'तिङन्त · विधिलिङ्',
}

/** Build a Sanskrit adjective sentence (`pronoun/noun + adj [+ copula]`) for Couple 1 & 2. */
export function adjectiveLine(
  adjKey: 'happy' | 'calm' | 'joyful' | Couple1AdjKey,
  per: StoryPerson,
  num: Num,
  gen: StoryGender,
  when: StoryWhen,
  lang: Lang = 'en',
): GeneratedOutput {
  const isMango = adjKey === 'ripe' || adjKey === 'sweet'
  const sel = normalizeSelection(null, { voice: 'kartari' }, { per, num, gen }, isMango ? 'mango' : 'person')
  // The speaker's gender still shows on the adjective (अहं प्रसन्ना), though the pronoun has none
  const effGen: StoryGender = isMango ? 'n' : sel.per !== 'p' && gen !== 'n' ? gen : sel.gen
  const effPer = sel.per
  const spec = ADJ_FORMS[adjKey]
  const rawEnd = spec[effGen][num]
  const adjFull = `${spec.base}${rawEnd}`
  const { stem, end } = safeSplit(spec.base, rawEnd)
  const copula =
    when === 'lan'
      ? COPULA_PAST[effPer][num]
      : when === 'lrt'
        ? COPULA_FUT[effPer][num]
        : when === 'lot'
          ? COPULA_LOT[effPer][num]
          : when === 'vidhi'
            ? COPULA_VIDHI[effPer][num]
            : ''
  const nounOrPronoun = decline(isMango ? MANGO : { per: effPer, gen: effGen }, 'nom', num)
  const en = localizedAdjGloss(lang, adjKey, effPer, num, effGen, when)
  const rawTokens: CanonicalToken[] = copula
    ? [
        { deva: nounOrPronoun, role: 'actor', grammar: 'प्रथमा (subject)' },
        { deva: adjFull, role: 'predicate', grammar: 'विशेषणम्', stemDeva: stem, endDeva: end },
        { deva: copula, role: 'aux', grammar: WHEN_SA[when] },
      ]
    : [
        { deva: nounOrPronoun, role: 'actor', grammar: 'प्रथमा (subject)' },
        { deva: adjFull, role: 'predicate', grammar: 'विशेषणम्', stemDeva: stem, endDeva: end },
      ]
  return finalizeOutput('sentence', 'विशेषणम्', rawTokens, en)
}

// ---------------------------------------------------------------------------
// Participants. Every pronoun and noun in a story sentence is one of these, declined by the case its role
// needs, so no construction keeps its own list of objects or agents.
// ---------------------------------------------------------------------------
type StoryCase = 'nom' | 'acc' | 'ins' | 'dat' | 'gen'
type Pronoun = { per: StoryPerson; gen: StoryGender }
type Participant = Pronoun | { noun: 'आम्र' | 'बीज' }
type Paradigm = Record<StoryCase, [string, string, string]>

const MANGO: Participant = { noun: 'आम्र' }
const SEED: Participant = { noun: 'बीज' }

const ASMAD: Paradigm = {
  nom: ['अहम्', 'आवाम्', 'वयम्'],
  acc: ['माम्', 'आवाम्', 'अस्मान्'],
  ins: ['मया', 'आवाभ्याम्', 'अस्माभिः'],
  dat: ['मह्यम्', 'आवाभ्याम्', 'अस्मभ्यम्'],
  gen: ['मम', 'आवयोः', 'अस्माकम्'],
}
const YUSHMAD: Paradigm = {
  nom: ['त्वम्', 'युवाम्', 'यूयम्'],
  acc: ['त्वाम्', 'युवाम्', 'युष्मान्'],
  ins: ['त्वया', 'युवाभ्याम्', 'युष्माभिः'],
  dat: ['तुभ्यम्', 'युवाभ्याम्', 'युष्मभ्यम्'],
  gen: ['तव', 'युवयोः', 'युष्माकम्'],
}
const TAD: Record<StoryGender, Paradigm> = {
  m: {
    nom: ['सः', 'तौ', 'ते'],
    acc: ['तम्', 'तौ', 'तान्'],
    ins: ['तेन', 'ताभ्याम्', 'तैः'],
    dat: ['तस्मै', 'ताभ्याम्', 'तेभ्यः'],
    gen: ['तस्य', 'तयोः', 'तेषाम्'],
  },
  f: {
    nom: ['सा', 'ते', 'ताः'],
    acc: ['ताम्', 'ते', 'ताः'],
    ins: ['तया', 'ताभ्याम्', 'ताभिः'],
    dat: ['तस्यै', 'ताभ्याम्', 'ताभ्यः'],
    gen: ['तस्याः', 'तयोः', 'तासाम्'],
  },
  n: {
    nom: ['तत्', 'ते', 'तानि'],
    acc: ['तत्', 'ते', 'तानि'],
    ins: ['तेन', 'ताभ्याम्', 'तैः'],
    dat: ['तस्मै', 'ताभ्याम्', 'तेभ्यः'],
    gen: ['तस्य', 'तयोः', 'तेषाम्'],
  },
}
const NOUNS: Record<'आम्र' | 'बीज', Paradigm> = {
  आम्र: {
    nom: ['आम्रम्', 'आम्रे', 'आम्राणि'],
    acc: ['आम्रम्', 'आम्रे', 'आम्राणि'],
    ins: ['आम्रेण', 'आम्राभ्याम्', 'आम्रैः'],
    dat: ['आम्राय', 'आम्राभ्याम्', 'आम्रेभ्यः'],
    gen: ['आम्रस्य', 'आम्रयोः', 'आम्राणाम्'],
  },
  बीज: {
    nom: ['बीजम्', 'बीजे', 'बीजानि'],
    acc: ['बीजम्', 'बीजे', 'बीजानि'],
    ins: ['बीजेन', 'बीजाभ्याम्', 'बीजैः'],
    dat: ['बीजाय', 'बीजाभ्याम्', 'बीजेभ्यः'],
    gen: ['बीजस्य', 'बीजयोः', 'बीजानाम्'],
  },
}

function decline(p: Participant, kase: StoryCase, num: Num = 0): string {
  if ('noun' in p) return NOUNS[p.noun][kase][num]
  return (p.per === 'u' ? ASMAD : p.per === 'm' ? YUSHMAD : TAD[p.gen])[kase][num]
}

/** The other person in the scene: I ↔ you, she ↔ he. */
function counterpart({ per, gen }: Pronoun): Pronoun {
  if (per === 'u') return { per: 'm', gen: 'm' }
  if (per === 'm') return { per: 'u', gen: 'm' }
  return { per: 'p', gen: gen === 'f' ? 'm' : 'f' }
}

/** What the root takes in its scene, whatever the construction: patient (कर्म) and recipient (सम्प्रदान). */
function sceneArguments(verbKey: StoryVerbKey, agent: Pronoun): { patient?: Participant; recipient?: Participant } {
  switch (verbKey) {
    case 'khad':
    case 'grah':
      return { patient: MANGO }
    case 'kship':
      return { patient: SEED }
    case 'da':
      return { patient: MANGO, recipient: counterpart(agent) }
    case 'drish':
    case 'pracch':
      return { patient: counterpart(agent) }
    default:
      return {}
  }
}

const CASE_SA: Record<StoryCase, string> = { nom: 'प्रथमा', acc: 'द्वितीया', ins: 'तृतीया', dat: 'चतुर्थी', gen: 'षष्ठी' }
const argToken = (role: TokenRole, p: Participant, kase: StoryCase, as: string, num: Num = 0): CanonicalToken => ({
  deva: decline(p, kase, num),
  role,
  grammar: `${CASE_SA[kase]} (${as})`,
})
/** Recipient and patient tokens; the patient's case is the only thing a construction decides. */
function argTokens(verbKey: StoryVerbKey, agent: Pronoun, patientCase: 'nom' | 'acc' | 'gen', causee = false): CanonicalToken[] {
  const { patient, recipient } = sceneArguments(verbKey, agent)
  return [
    ...(recipient ? [argToken('recipient', recipient, 'dat', 'recipient')] : []),
    ...(patient ? [argToken('object', patient, patientCase, causee ? 'causee' : patientCase === 'nom' ? 'object, now the subject' : 'object')] : []),
  ]
}
const formToken = (deva: string, grammar: string, role: TokenRole = 'predicate'): CanonicalToken => {
  const { stem, end } = splitFallbackEnding(deva)
  return { deva, role, grammar, stemDeva: stem, endDeva: end }
}

// Auxiliary verbs for "Wants to do" (इष्) and "Can do" (शक्) across 5 conversational lakāras
const ISH_FORMS: Record<StoryWhen, Record<StoryPerson, [string, string, string]>> = {
  lat: { u: ['इच्छामि', 'इच्छावः', 'इच्छामः'], m: ['इच्छसि', 'इच्छथः', 'इच्छथ'], p: ['इच्छति', 'इच्छतः', 'इच्छन्ति'] },
  lan: { u: ['ऐच्छम्', 'ऐच्छाव', 'ऐच्छाम'], m: ['ऐच्छः', 'ऐच्छतम्', 'ऐच्छत'], p: ['ऐच्छत्', 'ऐच्छताम्', 'ऐच्छन्'] },
  lrt: { u: ['एषिष्यामि', 'एषिष्यावः', 'एषिष्यामः'], m: ['एषिष्यसि', 'एषिष्यथः', 'एषिष्यथ'], p: ['एषिष्यति', 'एषिष्यतः', 'एषिष्यन्ति'] },
  lot: { u: ['इच्छानि', 'इच्छाव', 'इच्छाम'], m: ['इच्छ', 'इच्छतम्', 'इच्छत'], p: ['इच्छतु', 'इच्छताम्', 'इच्छन्तु'] },
  vidhi: { u: ['इच्छेयम्', 'इच्छेव', 'इच्छेम'], m: ['इच्छेः', 'इच्छेतम्', 'इच्छेत'], p: ['इच्छेत्', 'इच्छेताम्', 'इच्छेयुः'] },
}

const SHAK_FORMS: Record<StoryWhen, Record<StoryPerson, [string, string, string]>> = {
  lat: { u: ['शक्नोमि', 'शक्नुवः', 'शक्नुमः'], m: ['शक्नोषि', 'शक्नुथः', 'शक्नुथ'], p: ['शक्नोति', 'शक्नुतः', 'शक्नुवन्ति'] },
  lan: { u: ['अशक्नवम्', 'अशक्नुव', 'अशक्नुम'], m: ['अशक्नोः', 'अशक्नुतम्', 'अशक्नुत'], p: ['अशक्नोत्', 'अशक्नुताम्', 'अशक्नुवन्'] },
  lrt: { u: ['शक्ष्यामि', 'शक्ष्यावः', 'शक्ष्यामः'], m: ['शक्ष्यसि', 'शक्ष्यथः', 'शक्ष्यथ'], p: ['शक्ष्यति', 'शक्ष्यतः', 'शक्ष्यन्ति'] },
  lot: { u: ['शक्नवानि', 'शक्नवाव', 'शक्नवाम'], m: ['शक्नुहि', 'शक्नुतम्', 'शक्नुत'], p: ['शक्नोतु', 'शक्नुताम्', 'शक्नुवन्तु'] },
  vidhi: { u: ['शक्नुयाम्', 'शक्नुयाव', 'शक्नुयाम'], m: ['शक्नुयाः', 'शक्नुयातम्', 'शक्नुयात'], p: ['शक्नुयात्', 'शक्नुयाताम्', 'शक्नुयुः'] },
}

const LYUT_AGENT: Record<Exclude<LyutAgent, 'none'>, Pronoun & { num: Num }> = {
  me: { per: 'u', gen: 'm', num: 0 },
  you: { per: 'm', gen: 'm', num: 0 },
  him: { per: 'p', gen: 'm', num: 0 },
  her: { per: 'p', gen: 'f', num: 0 },
  us: { per: 'u', gen: 'm', num: 2 },
}
/**
 * The agent of a ल्युट् noun. कर्तृकर्मणोः कृति (2.3.65) gives agent and object the genitive; when both are expressed only
 * the object keeps it (2.3.66), so: मया आम्रस्य ग्रहणम्, but मम हसनम्.
 */
const lyutAgentCase = (verbKey: StoryVerbKey): 'ins' | 'gen' => (VERB_SPECS[verbKey].transitive ? 'ins' : 'gen')
export function lyutAgentSa(verbKey: StoryVerbKey, id: Exclude<LyutAgent, 'none'>): string {
  return decline(LYUT_AGENT[id], lyutAgentCase(verbKey), LYUT_AGENT[id].num)
}
/** The agent of a passive as the toolbar's person, gender and number describe it. */
export const passiveAgentSa = (sel: { per: StoryPerson; num: Num; gen: StoryGender }) => decline(sel, 'ins', sel.num)

const DEVA_VOWELS_RE = /^[अआइईउऊऋॠऌएऐओऔ]/

function finalizeOutput(
  kind: OutputKind,
  category: string,
  rawTokens: CanonicalToken[],
  en: string,
): GeneratedOutput {
  const tokens: CanonicalToken[] = rawTokens.map((t, i) => {
    const next = rawTokens[i + 1]?.deva
    const isLast = i === rawTokens.length - 1
    // One spelling for the word and for its highlighted ending: मोऽनुस्वारः (8.3.23) and the danda
    const surface = (w: string) => {
      const joined = next && w.endsWith('म्') && !DEVA_VOWELS_RE.test(next[0] || '') ? `${w.slice(0, -2)}ं` : w
      return kind === 'sentence' && isLast ? `${joined}।` : joined
    }
    if (t.stemDeva === undefined || t.endDeva === undefined) return { ...t, deva: surface(t.deva) }
    const split = safeSplit(t.stemDeva, surface(t.endDeva))
    return { ...t, deva: surface(t.deva), stemDeva: split.stem, endDeva: split.end }
  })
  return {
    kind,
    category,
    tokens,
    fullDeva: tokens.map((t) => t.deva).join(' '),
    en,
  }
}

type Build = {
  verbKey: StoryVerbKey
  dhatu: DhatuLite
  sel: StorySelection
  when: StoryWhen
  conv: ConvModeSelection
}
type Built = { kind: OutputKind; category: string; tokens: CanonicalToken[] }

const GEN_SA: Record<StoryGender, string> = { m: 'पुं°', f: 'स्त्री°', n: 'नपुं°' }
const subjectOf = (verbKey: StoryVerbKey, sel: StorySelection): Participant => (verbKey === 'pat' ? MANGO : sel)
const actorToken = (verbKey: StoryVerbKey, sel: StorySelection) => argToken('actor', subjectOf(verbKey, sel), 'nom', 'subject', sel.num)

/** ल्युट्: a nominal phrase, arguments in the genitive. */
function buildActionNoun({ verbKey, dhatu, sel, conv }: Build): Built | null {
  const form = resolveKrdantaForm(verbKey, dhatu, 'act-of-doing', 'n', 0)
  if (!form) return null
  const agent = conv.lyutAgent && conv.lyutAgent !== 'none' && verbKey !== 'pat' ? LYUT_AGENT[conv.lyutAgent] : null
  return {
    kind: 'noun',
    category: 'संज्ञा · ल्युट्',
    tokens: [
      ...(agent ? [argToken('actor', agent, lyutAgentCase(verbKey), 'agent', agent.num)] : []),
      ...(verbKey === 'pat' ? [argToken('actor', MANGO, 'gen', 'agent', sel.num)] : argTokens(verbKey, sel, 'gen')),
      formToken(form, `${dhatu.root} + ल्युट् · नपुं° प्रथमा`),
    ],
  }
}

/** तृच्: a nominal phrase; the object is genitive (2.3.65). */
function buildAgentNoun({ verbKey, dhatu, sel }: Build): Built | null {
  const form = resolveKrdantaForm(verbKey, dhatu, 'doer', sel.gen, sel.num)
  if (!form) return null
  return { kind: 'noun', category: 'संज्ञा · तृच्', tokens: [...argTokens(verbKey, sel, 'gen'), formToken(form, `${dhatu.root} + तृच् · ${GEN_SA[sel.gen]}`)] }
}

/** क्त्वा / ल्यप् / तुमुन्: indeclinable. The agent belongs to the main verb (3.4.21, 3.3.158), so none is named. */
function buildIndeclinable({ verbKey, dhatu, sel, conv }: Build): Built | null {
  const k = conv.krdanta as 'having-done' | 'to-do'
  const form = resolveKrdantaForm(verbKey, dhatu, k, 'm', 0)
  if (!form) return null
  const suf = k === 'to-do' ? 'तुमुन्' : VERB_SPECS[verbKey].hasPrefix ? 'ल्यप्' : 'क्त्वा'
  return { kind: 'phrase', category: `अव्यय · ${suf}`, tokens: [...argTokens(verbKey, sel, 'acc'), formToken(form, `${dhatu.root} + ${suf} · अव्यय`)] }
}

/**
 * कर्मणि participles and कृत्य: they agree with the patient, which stands in the nominative.
 * With no patient (अकर्मक) they are impersonal, neuter singular.
 */
function patientAgreement(verbKey: StoryVerbKey, sel: StorySelection): StoryGender {
  const { patient } = sceneArguments(verbKey, sel)
  return patient && !('noun' in patient) ? patient.gen : 'n'
}

function buildGerundive({ verbKey, dhatu, sel, conv }: Build): Built | null {
  const k = conv.krdanta as 'must-do' | 'should-do' | 'to-be-done'
  const gen = patientAgreement(verbKey, sel)
  const form = resolveKrdantaForm(verbKey, dhatu, k, gen, 0)
  if (!form) return null
  const suf = k === 'must-do' ? 'तव्यत्' : k === 'should-do' ? 'अनीयर्' : VERB_SPECS[verbKey].krtyaSuffix ?? 'यत्'
  return { kind: 'sentence', category: `कृत्य · ${suf}`, tokens: [...argTokens(verbKey, sel, 'nom'), formToken(form, `${dhatu.root} + ${suf} · ${GEN_SA[gen]} प्रथमा`)] }
}

function buildParticiple({ verbKey, dhatu, sel, conv }: Build): Built | null {
  const k = conv.krdanta as 'doing' | 'going-to-do' | 'being-done' | 'done' | 'has-done'
  const { patient } = sceneArguments(verbKey, sel)

  // With no spoken object in the scene, substantivize the neuter. Active completion uses क्तवतु.
  if (verbKey === 'vad' && k === 'done') {
    const spoken = resolveKrdantaForm(verbKey, dhatu, k, 'n', 0)
    return spoken && { kind: 'phrase', category: 'कृदन्त · क्त', tokens: [formToken(spoken, 'वद् + क्त · नपुंसकलिङ्ग प्रथमा')] } || null
  }
  if (k === 'being-done' || (k === 'done' && patient)) {
    const gen = patientAgreement(verbKey, sel)
    const form = resolveKrdantaForm(verbKey, dhatu, k, gen, 0)
    if (!form || !patient) return null
    const suf = k === 'being-done' ? 'कर्मणि शानच्' : 'क्त'
    return {
      kind: 'phrase',
      category: `कृदन्त · ${suf}`,
      tokens: [formToken(form, `${dhatu.root} + ${suf} · ${GEN_SA[gen]} प्रथमा`), argToken('object', patient, 'nom', 'the one it describes')],
    }
  }

  const form = resolveKrdantaForm(verbKey, dhatu, k, sel.gen, sel.num)
  if (!form) return null
  const suf = k === 'doing' ? 'शतृ' : k === 'going-to-do' ? 'भविष्यत् शतृ' : k === 'has-done' ? 'क्तवतु' : 'क्त'
  const word = formToken(form, `${dhatu.root} + ${suf} · ${GEN_SA[sel.gen]} प्रथमा`)
  // क्तवतु stands as the verb of a sentence; the others qualify a noun
  if (k === 'has-done') return { kind: 'sentence', category: 'कृदन्त · क्तवतु', tokens: [actorToken(verbKey, sel), ...argTokens(verbKey, sel, 'acc'), word] }
  const mango = verbKey === 'pat' ? [actorToken(verbKey, sel)] : []
  return { kind: 'phrase', category: `कृदन्त · ${suf}`, tokens: k === 'done' ? [word, ...mango] : [...mango, ...argTokens(verbKey, sel, 'acc'), word] }
}

/** The second action that makes “while …” a sentence: she laughs while eating; the mango is seen falling. */
const WHILE_MAIN: Record<'has' | 'vad' | 'seen', { forms: [string, string, string]; grammar: string }> = {
  has: { forms: ['हसति', 'हसतः', 'हसन्ति'], grammar: 'हस् · तिङन्त · लट्' },
  vad: { forms: ['वदति', 'वदतः', 'वदन्ति'], grammar: 'वद् · तिङन्त · लट्' },
  seen: { forms: ['दृश्यते', 'दृश्येते', 'दृश्यन्ते'], grammar: 'दृश् · कर्मणि · लट्' },
}
export const whileMainOf = (verbKey: StoryVerbKey): keyof typeof WHILE_MAIN => (verbKey === 'pat' ? 'seen' : verbKey === 'has' ? 'vad' : 'has')

const LAUGH_PRESENT: Record<StoryPerson, [string, string, string]> = {
  u: ['हसामि', 'हसावः', 'हसामः'],
  m: ['हससि', 'हसथः', 'हसथ'],
  p: WHILE_MAIN.has.forms,
}

function buildExpression({ verbKey, dhatu, sel, when, conv }: Build): Built | null {
  const scene = viewingScene(verbKey, conv)
  if (scene) {
    const impersonal = conv.voice === 'bhave'
    if (conv.family !== 'mula' || (conv.voice !== 'kartari' && !(impersonal && scene === 'after' && verbKey === 'has'))) return null
    const after = scene === 'after'
    const modifier = after ? VERB_SPECS.drish.ktvaOrLyap : VERB_SPECS.drish.shatr[sel.gen][sel.num]
    const viewer = impersonal ? argToken('actor', sel, 'ins', 'agent', sel.num) : actorToken(verbKey, sel)
    return {
      kind: 'sentence',
      category: `प्रयोगः · ${after ? 'क्त्वा' : 'शतृ'}${impersonal ? ' · भावे' : ''}`,
      tokens: [
        viewer,
        argToken('object', { per: 'p', gen: viewedGender(sel) }, 'acc', 'object of दृश्'),
        formToken(modifier, after ? 'दृश् + क्त्वा · अव्यय' : `दृश् + शतृ · ${GEN_SA[sel.gen]} प्रथमा`, 'modifier'),
        formToken(impersonal ? 'हस्यते' : LAUGH_PRESENT[sel.per][sel.num], impersonal ? 'हस् · भावे · लट्' : WHILE_MAIN.has.grammar),
      ],
    }
  }
  if (conv.expr === 'after-seeing' || conv.expr === 'while-seeing') return null
  if (conv.expr === 'while') {
    const form = resolveKrdantaForm(verbKey, dhatu, 'doing', sel.gen, sel.num)
    if (!form) return null
    const main = WHILE_MAIN[whileMainOf(verbKey)]
    return {
      kind: 'sentence',
      category: 'प्रयोगः · शतृ',
      tokens: [
        actorToken(verbKey, sel),
        ...argTokens(verbKey, sel, 'acc'),
        formToken(form, `${dhatu.root} + शतृ · ${GEN_SA[sel.gen]} प्रथमा`, 'modifier'),
        formToken(main.forms[sel.num], main.grammar),
      ],
    }
  }
  if (verbKey === 'pat') return null
  const wants = conv.expr === 'wants'
  const tumun = resolveKrdantaForm(verbKey, dhatu, 'to-do', 'm', 0)
  if (!tumun) return null
  return {
    kind: 'sentence',
    category: wants ? 'प्रयोगः · तुमुन् + इष्' : 'प्रयोगः · तुमुन् + शक्',
    tokens: [
      actorToken(verbKey, sel),
      ...argTokens(verbKey, sel, 'acc'),
      { deva: tumun, role: 'aux', grammar: 'तुमुन् (infinitive)' },
      formToken((wants ? ISH_FORMS : SHAK_FORMS)[when][sel.per][sel.num], `${wants ? 'इष्' : 'शक्'} · ${WHEN_SA[when]}`),
    ],
  }
}

/** तिङन्त. कर्तरि agrees with the subject; कर्मणि with the patient, now nominative; भावे is always third singular. */
function buildFinite({ verbKey, dhatu, sel, when, conv }: Build): Built | null {
  const { family, voice } = conv
  if (!isVoiceSupported(verbKey, family, voice)) return null
  const table = familyView(dhatu, family, voice === 'kartari' ? 'kartari' : 'karmani', dhatu.derived)
  if (!table) return null

  const { patient } = sceneArguments(verbKey, sel)
  const { personalCausee, questioned } = finiteRoles(verbKey, conv)
  const complement: CanonicalToken[] = personalCausee ? [argToken('object', MANGO, 'acc', 'thing seen')]
    : questioned ? [{ deva: 'प्रश्नम्', role: 'object', grammar: 'द्वितीया (question asked)' }] : []
  const patientPer: StoryPerson = patient && !('noun' in patient) ? patient.per : 'p'
  const agreesWith = voice === 'kartari' ? subject(sel.per, sel.num, 'm') : subject(voice === 'karmani' ? patientPer : 'p', 0, 'm')
  const cell: Cell | null = cellFor(table, when, agreesWith)
  if (!cell?.form) return null

  // Rank only attested alternatives. Leave the full paradigm (including चिण्वद्) untouched.
  const familiar = when === 'lrt' && voice !== 'kartari' && family === 'mula'
    ? cell.also.find(({ form }) => /^(दास्य|द्रक्ष्य|स्थास्य|ग्रहीष्य)/.test(form)) : undefined
  const tag = `${family === 'nic' ? ' · णिच्' : ''}${voice === 'karmani' ? ' · कर्मणि' : voice === 'bhave' ? ' · भावे' : ''}`
  const verb: CanonicalToken = {
    ...formToken(familiar?.form ?? cell.form, `${dhatu.root}${tag} · ${WHEN_SA[when]}`),
    ...(!familiar && cell.stem ? { stemDeva: cell.stem, endDeva: cell.end } : {}),
  }
  const actor =
    voice === 'kartari'
      ? [family === 'nic' ? argToken('actor', sel, 'nom', 'causer', sel.num) : actorToken(verbKey, sel)]
      : voice === 'karmani' && conv.lyutAgent === 'none'
        ? []
        : [argToken('actor', sel, 'ins', family === 'nic' ? 'causer' : 'agent', sel.num)]
  return {
    kind: 'sentence',
    category: `${WHEN_SA[when]}${tag}`,
    tokens: [
      ...actor,
      ...argTokens(verbKey, sel, voice === 'karmani' ? 'nom' : 'acc', personalCausee),
      ...complement,
      ...(conv.expr === 'repeatedly' ? [{ deva: 'पुनः पुनः', role: 'modifier' as const, grammar: 'अव्यय (repeatedly)' }] : []),
      verb,
    ],
  }
}

function build(b: Build): Built | null {
  const k = b.conv.krdanta
  if (k) {
    if (!isKrdantaSupported(b.verbKey, k)) return null
    if (k === 'act-of-doing') return buildActionNoun(b)
    if (k === 'doer') return buildAgentNoun(b)
    if (k === 'having-done' || k === 'to-do') return buildIndeclinable(b)
    if (k === 'must-do' || k === 'should-do' || k === 'to-be-done') return buildGerundive(b)
    return buildParticiple(b)
  }
  return b.conv.expr && b.conv.expr !== 'repeatedly' ? buildExpression(b) : buildFinite(b)
}

/**
 * Build one Sanskrit output and its translation. Both are made from the same normalised selection, so a control
 * that does not apply to the construction can change neither of them.
 */
export function storyLine(
  verbKey: StoryVerbKey,
  dhatu: DhatuLite | null,
  per: StoryPerson,
  num: Num,
  gen: StoryGender,
  when: StoryWhen,
  lang: Lang = 'en',
  conv: ConvModeSelection = { family: 'mula', voice: 'kartari' },
): GeneratedOutput | null {
  if (!dhatu) return null
  const sel = normalizeSelection(verbKey, conv, { per, num, gen })
  const out = build({ verbKey, dhatu, sel, when, conv })
  if (!out) return null
  const gloss = localizedStoryGloss(lang, verbKey, sel.per, sel.num, sel.gen, when, conv)
  return { ...finalizeOutput(out.kind, out.category, out.tokens, gloss), reading: sceneReading(verbKey, conv, lang) }
}

const SHRU_FORMS: Record<StoryWhen, string> = {
  lan: 'अशृणोत्',
  lat: 'शृणोति',
  lrt: 'श्रोष्यति',
  lot: 'शृणोतु',
  vidhi: 'शृणुयात्',
}

// उत्तरम् + दा. Keep म् before the imperfect augment.
const GIVE: Record<StoryWhen, Record<StoryPerson, string[]>> = {
  lan: { u: ['अददाम्','अदद्व','अदद्म'], m: ['अददाः','अदत्तम्','अदत्त'], p: ['अददात्','अदत्ताम्','अददुः'] },
  lat: { u: ['ददामि','दद्वः','दद्मः'], m: ['ददासि','दत्थः','दत्थ'], p: ['ददाति','दत्तः','ददति'] },
  lrt: { u: ['दास्यामि','दास्यावः','दास्यामः'], m: ['दास्यसि','दास्यथः','दास्यथ'], p: ['दास्यति','दास्यतः','दास्यन्ति'] },
  lot: { u: ['ददानि','ददाव','ददाम'], m: ['देहि','दत्तम्','दत्त'], p: ['ददातु','दत्ताम्','ददतु'] },
  vidhi: { u: ['दद्याम्','दद्याव','दद्याम'], m: ['दद्याः','दद्यातम्','दद्यात'], p: ['दद्यात्','दद्याताम्','दद्युः'] },
}
export function replyForm(per: StoryPerson, num: Num, when: StoryWhen) {
  return joinWithAnusvara(['उत्तरम्', GIVE[when][per][num]])
}

const PRAISE_FORMS: Record<StoryWhen, Record<StoryPerson, [string, string, string]>> = {
  lan: {
    u: ['प्राशंसम्', 'प्राशंसाव', 'प्राशंसाम'],
    m: ['प्राशंसः', 'प्राशंसतम्', 'प्राशंसत'],
    p: ['प्राशंसत्', 'प्राशंसताम्', 'प्राशंसन्'],
  },
  lat: {
    u: ['प्रशंसामि', 'प्रशंसावः', 'प्रशंसामः'],
    m: ['प्रशंससि', 'प्रशंसथः', 'प्रशंसथ'],
    p: ['प्रशंसति', 'प्रशंसतः', 'प्रशंसन्ति'],
  },
  lrt: {
    u: ['प्रशंसिष्यामि', 'प्रशंसिष्यावः', 'प्रशंसिष्यामः'],
    m: ['प्रशंसिष्यसि', 'प्रशंसिष्यथः', 'प्रशंसिष्यथ'],
    p: ['प्रशंसिष्यति', 'प्रशंसिष्यतः', 'प्रशंसिष्यन्ति'],
  },
  lot: {
    u: ['प्रशंसानि', 'प्रशंसाव', 'प्रशंसाम'],
    m: ['प्रशंस', 'प्रशंसतम्', 'प्रशंसत'],
    p: ['प्रशंसतु', 'प्रशंसताम्', 'प्रशंसन्तु'],
  },
  vidhi: {
    u: ['प्रशंसेयम्', 'प्रशंसेव', 'प्रशंसेम'],
    m: ['प्रशंसेः', 'प्रशंसेतम्', 'प्रशंसेत'],
    p: ['प्रशंसेत्', 'प्रशंसेताम्', 'प्रशंसेयुः'],
  },
}

/** Build a Sanskrit compliment sentence (`सा तं प्रशंसति।` etc.) for Couple 2. */
export function praiseLine(
  per: StoryPerson,
  num: Num,
  gen: StoryGender,
  when: StoryWhen,
  lang: Lang = 'en',
): GeneratedOutput {
  const agent = normalizeSelection(null, { voice: 'kartari' }, { per, num, gen })
  const form = PRAISE_FORMS[when][per][num]
  const rawTokens: CanonicalToken[] = [
    argToken('actor', agent, 'nom', 'subject', num),
    argToken('object', counterpart(agent), 'acc', 'object'),
    formToken(form, `प्र+शंस् · ${WHEN_SA[when]}`),
  ]
  return finalizeOutput('sentence', WHEN_SA[when], rawTokens, localizedPairedGloss(lang, 'praise_main', agent.gen, when, per, num))
}

/** Build the companion observer/receiver clause (e.g. "she talks · he listens", "she asks · he replies", "she compliments · he smiles"). */
export function pairedStoryLine(
  verbKey: StoryVerbKey | 'praise',
  drishDhatu: DhatuLite | null,
  grahDhatu: DhatuLite | null,
  hasDhatu: DhatuLite | null,
  per: StoryPerson,
  num: Num,
  gen: StoryGender,
  when: StoryWhen,
  lang: Lang = 'en',
): { fullDeva: string; en: string } | null {
  if (per !== 'p' || num !== 0) return null
  const effGen: Gender = gen === 'n' ? 'm' : gen
  let partnerVerb: 'grah' | 'shru' | 'uttar' | 'has' | null = null
  let partnerGen: Gender = effGen === 'm' ? 'f' : 'm'
  if (verbKey === 'pat') {
    partnerVerb = 'grah'
    partnerGen = 'f'
  } else if (verbKey === 'da') {
    partnerVerb = 'grah'
  } else if (verbKey === 'vad') {
    partnerVerb = 'shru'
  } else if (verbKey === 'pracch') {
    partnerVerb = 'uttar'
  } else if (verbKey === 'praise') {
    partnerVerb = 'has'
  }
  if (!partnerVerb) return null
  const subj = subject('p', 0, partnerGen)
  if (partnerVerb === 'shru' || partnerVerb === 'uttar') {
    const form = partnerVerb === 'shru' ? SHRU_FORMS[when] : replyForm(per, num, when)
    return {
      fullDeva: `${subj.sk} ${form}।`,
      en: localizedPairedGloss(lang, partnerVerb, partnerGen, when),
    }
  }
  const dhatu = partnerVerb === 'grah' ? grahDhatu : hasDhatu
  if (!dhatu) return null
  const cell = cellFor(dhatu, when, subj)
  if (!cell || !cell.form) return null
  return {
    fullDeva: `${subj.sk} ${cell.form}।`,
    en: localizedPairedGloss(lang, partnerVerb, partnerGen, when),
  }
}
