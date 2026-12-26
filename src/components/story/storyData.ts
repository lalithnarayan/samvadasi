import { cellFor, subject, type DhatuLite, type Gender, type Num, type PersonId } from '@/lib/grammar'
import type { Lang } from '@/lib/i18n'
import { localizedAdjGloss, localizedPairedGloss, localizedStoryGloss } from './storyI18n'

export type StoryPerson = Extract<PersonId, 'u' | 'm' | 'p'>
export type StoryWhen = 'lan' | 'lat' | 'lrt'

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
  { id: 'praise', kind: 'verb', root: 'प्रशंस्', verbKey: 'pracch', defaultPer: 'p', defaultNum: 0, defaultGen: 'f' },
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

const MANGO_NOUN: Record<Num, string> = {
  0: 'आम्रम्',
  1: 'आम्रे',
  2: 'आम्राणि',
}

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
      return { video: 'eat-loop', start: 0.84, end: 0.94, targetP: 0.55 }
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
  { base: string; m: [string, string, string]; f: [string, string, string]; n?: [string, string, string] }
> = {
  happy: { base: 'प्रसन्न', m: ['ः', 'ौ', 'ाः'], f: ['ा', 'े', 'ाः'] },
  calm: { base: 'शान्त', m: ['ः', 'ौ', 'ाः'], f: ['ा', 'े', 'ाः'] },
  joyful: { base: 'मुदित', m: ['ः', 'ौ', 'ाः'], f: ['ा', 'े', 'ाः'] },
  ripe: { base: 'पक्व', m: ['ः', 'ौ', 'ाः'], f: ['ा', 'े', 'ाः'], n: ['म्', 'े', 'ानि'] },
  sweet: { base: 'मधुर', m: ['ः', 'ौ', 'ाः'], f: ['ा', 'े', 'ाः'], n: ['म्', 'े', 'ानि'] },
  full: { base: 'तृप्त', m: ['ः', 'ौ', 'ाः'], f: ['ा', 'े', 'ाः'] },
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

/** Build a Sanskrit adjective line (`pronoun/noun + stem + gender/number ending`) for Couple 1 & 2. */
export function adjectiveLine(
  adjKey: 'happy' | 'calm' | 'joyful' | Couple1AdjKey,
  per: StoryPerson,
  num: Num,
  gen: Gender,
  when: StoryWhen,
  lang: Lang = 'en',
): { pronoun: string; stem: string; end: string; fullDeva: string; en: string } {
  const isMango = adjKey === 'ripe' || adjKey === 'sweet'
  const effPer: StoryPerson = isMango ? 'p' : per
  const subj = subject(effPer, num, gen)
  const spec = ADJ_FORMS[adjKey]
  const rawEnd = isMango && spec.n ? spec.n[num] : spec[gen][num]
  const adjFull = `${spec.base}${rawEnd}`
  const { stem, end } = safeSplit(spec.base, rawEnd)
  const copula = when === 'lan' ? COPULA_PAST[effPer][num] : when === 'lrt' ? COPULA_FUT[effPer][num] : ''
  const nounOrPronoun = isMango ? MANGO_NOUN[num] : subj.sk
  const fullDeva = copula ? `${nounOrPronoun} ${adjFull} ${copula}` : `${nounOrPronoun} ${adjFull}`
  const en = localizedAdjGloss(lang, adjKey, effPer, num, gen, when)
  return {
    pronoun: nounOrPronoun,
    stem,
    end: copula ? `${end} ${copula}` : end,
    fullDeva,
    en,
  }
}

/** Build an unjoined Sanskrit line (`pronoun + stem + ending`) and localized gloss. */
export function storyLine(
  verbKey: StoryVerbKey,
  dhatu: DhatuLite | null,
  per: StoryPerson,
  num: Num,
  gen: Gender,
  when: StoryWhen,
  lang: Lang = 'en',
): { pronoun: string; actor?: string; receiver?: string; stem: string; end: string; fullDeva: string; en: string } | null {
  if (!dhatu) return null

  if (verbKey === 'pat') {
    const subj = subject('p', num, 'm')
    const cell = cellFor(dhatu, when, subj)
    if (!cell || !cell.form) return null
    const noun = MANGO_NOUN[num]
    const parts = cell.stem ? { stem: cell.stem, end: cell.end } : splitFallbackEnding(cell.form)
    return {
      pronoun: noun,
      stem: parts.stem,
      end: parts.end,
      fullDeva: `${noun} ${cell.form}`,
      en: localizedStoryGloss(lang, 'pat', 'p', num, 'm', when),
    }
  }

  const subj = subject(per, num, gen)
  const cell = cellFor(dhatu, when, subj)
  if (!cell || !cell.form) return null

  const parts = cell.stem ? { stem: cell.stem, end: cell.end } : splitFallbackEnding(cell.form)

  // Actor + receiver/object phrases (keeps pronouns unjoined and clear for learners)
  let objectSa = ''
  if (verbKey === 'da') {
    objectSa = per === 'u' ? 'तुभ्यम्' : per === 'm' ? 'मह्यम्' : gen === 'f' ? 'तस्मै' : 'तस्यै'
  } else if (verbKey === 'grah' || verbKey === 'khad') {
    objectSa = 'आम्रम्'
  } else if (verbKey === 'kship') {
    objectSa = 'बीजम्'
  } else if (verbKey === 'drish' || verbKey === 'pracch') {
    objectSa = per === 'u' ? 'त्वाम्' : per === 'm' ? 'माम्' : gen === 'f' ? 'तम्' : 'ताम्'
  }

  const subjectWithObj = objectSa ? `${subj.sk} ${objectSa}` : subj.sk
  return {
    pronoun: subjectWithObj,
    actor: subj.sk,
    receiver: objectSa || undefined,
    stem: parts.stem,
    end: parts.end,
    fullDeva: `${subjectWithObj} ${cell.form}`,
    en: localizedStoryGloss(lang, verbKey, per, num, gen, when),
  }
}

const SHRU_FORMS: Record<StoryWhen, string> = {
  lan: 'अशृणोत्',
  lat: 'शृणोति',
  lrt: 'श्रोष्यति',
}

const UTTAR_FORMS: Record<StoryWhen, string> = {
  lan: 'उदतरत्',
  lat: 'उत्तरति',
  lrt: 'उत्तरिष्यति',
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
}

/** Build a Sanskrit compliment sentence (`सा तम् प्रशंसति` etc.) for Couple 2. */
export function praiseLine(
  per: StoryPerson,
  num: Num,
  gen: Gender,
  when: StoryWhen,
  lang: Lang = 'en',
): { pronoun: string; actor?: string; receiver?: string; stem: string; end: string; fullDeva: string; en: string } {
  const subj = subject(per, num, gen)
  const form = PRAISE_FORMS[when][per][num]
  const obj = per === 'u' ? 'त्वाम्' : per === 'm' ? 'माम्' : gen === 'f' ? 'तम्' : 'ताम्'
  const parts = splitFallbackEnding(form)
  const actorObj = `${subj.sk} ${obj}`
  return {
    pronoun: actorObj,
    actor: subj.sk,
    receiver: obj,
    stem: parts.stem,
    end: parts.end,
    fullDeva: `${actorObj} ${form}`,
    en: localizedPairedGloss(lang, 'praise_main', gen, when, per, num),
  }
}

/** Build the companion observer/receiver clause (e.g. "she talks · he listens", "she asks · he replies", "she compliments · he smiles"). */
export function pairedStoryLine(
  verbKey: StoryVerbKey | 'praise',
  drishDhatu: DhatuLite | null,
  grahDhatu: DhatuLite | null,
  hasDhatu: DhatuLite | null,
  per: StoryPerson,
  num: Num,
  gen: Gender,
  when: StoryWhen,
  lang: Lang = 'en',
): { fullDeva: string; en: string } | null {
  if (per !== 'p' || num !== 0) return null
  let partnerVerb: 'grah' | 'shru' | 'uttar' | 'has' | null = null
  let partnerGen: Gender = gen === 'm' ? 'f' : 'm'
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
    const form = partnerVerb === 'shru' ? SHRU_FORMS[when] : UTTAR_FORMS[when]
    return {
      fullDeva: `${subj.sk} ${form}`,
      en: localizedPairedGloss(lang, partnerVerb, partnerGen, when),
    }
  }
  const dhatu = partnerVerb === 'grah' ? grahDhatu : hasDhatu
  if (!dhatu) return null
  const cell = cellFor(dhatu, when, subj)
  if (!cell || !cell.form) return null
  return {
    fullDeva: `${subj.sk} ${cell.form}`,
    en: localizedPairedGloss(lang, partnerVerb, partnerGen, when),
  }
}
