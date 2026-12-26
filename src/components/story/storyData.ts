import { cellFor, subject, type DhatuLite, type Gender, type Num, type PersonId } from '@/lib/grammar'
import type { Lang } from '@/lib/i18n'
import { ADJ_GLOSS_LOC, localizedStoryGloss } from './storyI18n'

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
  if (p < 0.53) return 'eat'
  if (p < 0.57) return 'throw'
  return 'talk'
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
        ? { video: 'eat-loop', start: 0.28, end: 0.5, targetP: 0.5 }
        : { video: 'give', start: 0.28, end: 1.0, targetP: 0.42 }
    case 'throw':
      return { video: 'eat-loop', start: 0.75, end: 1.0, targetP: 0.56 }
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

const ADJ_FORMS: Record<'happy' | 'calm', { base: string; m: [string, string, string]; f: [string, string, string] }> = {
  happy: { base: 'प्रसन्न', m: ['ः', 'ौ', 'ाः'], f: ['ा', 'े', 'ाः'] },
  calm: { base: 'शान्त', m: ['ः', 'ौ', 'ाः'], f: ['ा', 'े', 'ाः'] },
}

/** Build a Sanskrit adjective line (`pronoun + stem + gender/number ending`) for Couple 2. */
export function adjectiveLine(
  adjKey: 'happy' | 'calm',
  per: StoryPerson,
  num: Num,
  gen: Gender,
  when: StoryWhen,
  lang: Lang = 'en',
): { pronoun: string; stem: string; end: string; fullDeva: string; en: string } {
  const subj = subject(per, num, gen)
  const spec = ADJ_FORMS[adjKey]
  const rawEnd = spec[gen][num]
  const adjFull = `${spec.base}${rawEnd}`
  const { stem, end } = safeSplit(spec.base, rawEnd)
  const copula = when === 'lan' ? 'आसीत्' : when === 'lrt' ? 'भविष्यति' : ''
  const fullDeva = copula ? `${subj.sk} ${adjFull} ${copula}` : `${subj.sk} ${adjFull}`
  const tIdx = when === 'lan' ? 0 : when === 'lrt' ? 2 : 1
  let glossVerb = ADJ_GLOSS_LOC[lang][adjKey][tIdx]
  if (lang === 'en') {
    const word = adjKey
    if (when === 'lan') glossVerb = per === 'u' && num === 0 ? `was ${word}` : num === 0 && per === 'p' ? `was ${word}` : `were ${word}`
    else if (when === 'lat') glossVerb = per === 'u' && num === 0 ? `am ${word}` : num === 0 && per === 'p' ? `is ${word}` : `are ${word}`
  }
  const en = lang === 'en' ? `${subj.en} ${glossVerb}` : glossVerb
  return {
    pronoun: subj.sk,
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
): { pronoun: string; stem: string; end: string; fullDeva: string; en: string } | null {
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
  return {
    pronoun: subj.sk,
    stem: parts.stem,
    end: parts.end,
    fullDeva: `${subj.sk} ${cell.form}`,
    en: localizedStoryGloss(lang, verbKey, per, num, gen, when),
  }
}
