import type { DhatuLite, Num } from '@/lib/grammar'
import type { StoryVerbKey } from './storyData'

export type StoryGender = 'm' | 'f' | 'n'

export type StoryVoice = 'kartari' | 'karmani' | 'bhave'
export type StoryFamily = 'mula' | 'nic'

export type StoryExprId = 'wants' | 'can' | 'repeatedly' | 'while' | 'while-seeing' | 'after-seeing'

export type ObligationAlt = 'must-do' | 'should-do' | 'to-be-done'

export type KrdantaKey =
  | 'doing'
  | 'being-done'
  | 'done'
  | 'has-done'
  | 'having-done'
  | 'to-do'
  | 'must-do'
  | 'should-do'
  | 'to-be-done'
  | 'going-to-do'
  | 'doer'
  | 'act-of-doing'

const DEVA_VOWELS = /^[अआइईउऊऋॠऌएऐओऔ]/

/**
 * Apply Pāṇinian मोऽनुस्वारः (8.3.23): final म् becomes ं before a consonant,
 * and stays म् before a vowel or at the end of an utterance.
 */
export function joinWithAnusvara(tokens: string[]): string {
  const clean = tokens.filter(Boolean)
  if (clean.length === 0) return ''
  const out: string[] = []
  for (let i = 0; i < clean.length; i++) {
    let tok = clean[i]
    const next = clean[i + 1]
    if (next && tok.endsWith('म्') && !DEVA_VOWELS.test(next[0] || '')) {
      tok = `${tok.slice(0, -2)}ं`
    }
    out.push(tok)
  }
  return out.join(' ')
}

export type KrdantaMeta = {
  id: KrdantaKey
  label: string
  saName: string
  example: string
}

export const KRDANTA_LIST: KrdantaMeta[] = [
  { id: 'doing', label: 'Doing', saName: 'शतृ', example: 'कुर्वन्' },
  { id: 'being-done', label: 'Being done', saName: 'कर्मणि शानच्', example: 'क्रियमाणम्' },
  { id: 'done', label: 'Done', saName: 'क्त', example: 'कृतम्' },
  { id: 'has-done', label: 'Has done', saName: 'क्तवतु', example: 'कृतवान्' },
  { id: 'having-done', label: 'Having done', saName: 'क्त्वा', example: 'कृत्वा' },
  { id: 'to-do', label: 'To do', saName: 'तुमुन्', example: 'कर्तुम्' },
  { id: 'must-do', label: 'Obligation', saName: 'तव्यत्', example: 'कर्तव्यम्' },
  { id: 'should-do', label: 'Obligation', saName: 'अनीयर्', example: 'करणीयम्' },
  { id: 'to-be-done', label: 'To be done', saName: 'ण्यत्', example: 'कार्यम्' },
  { id: 'going-to-do', label: 'Going to do', saName: 'भविष्यत् शतृ', example: 'करिष्यन्' },
  { id: 'doer', label: 'Doer', saName: 'तृच्', example: 'कर्ता' },
  { id: 'act-of-doing', label: 'Act of doing', saName: 'ल्युट्', example: 'करणम्' },
]

export type VerbGrammarSpec = {
  transitive: boolean
  hasPrefix?: boolean
  shatr: { m: [string, string, string]; f: [string, string, string]; n: [string, string, string] }
  futureShatr: { m: [string, string, string]; f: [string, string, string]; n: [string, string, string] }
  karmaniShanacStem: string | null
  ktaStem: string
  ktvaOrLyap: string
  tumun: string
  tavyaStem: string
  aniyaStem: string
  yatNyatStem: string | null
  /** Which कृत्य suffix gives yatNyatStem: यत् (3.1.97), ण्यत् (3.1.124) or क्यप् (3.1.110). */
  krtyaSuffix?: 'यत्' | 'ण्यत्' | 'क्यप्'
  trcStem: string
  lyut: string
}

function shatrTriplet(stemStrong: string, stemWeak: string, femSg: string): VerbGrammarSpec['shatr'] {
  return {
    m: [`${stemStrong}न्`, `${stemStrong}न्तौ`, `${stemStrong}न्तः`],
    f: [femSg, `${femSg.slice(0, -1)}्यौ`, `${femSg.slice(0, -1)}्यः`],
    n: [`${stemWeak}त्`, femSg, `${stemWeak}न्ति`],
  }
}

export const VERB_SPECS: Record<StoryVerbKey, VerbGrammarSpec> = {
  khad: {
    transitive: true,
    shatr: shatrTriplet('खाद', 'खाद', 'खादन्ती'),
    futureShatr: shatrTriplet('खादिष्य', 'खादिष्य', 'खादिष्यन्ती'),
    karmaniShanacStem: 'खाद्यमान',
    ktaStem: 'खादित',
    ktvaOrLyap: 'खादित्वा',
    tumun: 'खादितुम्',
    tavyaStem: 'खादितव्य',
    aniyaStem: 'खादनीय',
    yatNyatStem: 'खाद्य',
    krtyaSuffix: 'ण्यत्',
    trcStem: 'खादितृ',
    lyut: 'खादनम्',
  },
  pat: {
    transitive: false,
    shatr: shatrTriplet('पत', 'पत', 'पतन्ती'),
    futureShatr: shatrTriplet('पतिष्य', 'पतिष्य', 'पतिष्यन्ती'),
    karmaniShanacStem: null,
    ktaStem: 'पतित',
    ktvaOrLyap: 'पतित्वा',
    tumun: 'पतितुम्',
    tavyaStem: 'पतितव्य',
    aniyaStem: 'पतनीय',
    yatNyatStem: null,
    trcStem: 'पतितृ',
    lyut: 'पतनम्',
  },
  stha: {
    transitive: false,
    shatr: shatrTriplet('तिष्ठ', 'तिष्ठ', 'तिष्ठन्ती'),
    futureShatr: shatrTriplet('स्थास्य', 'स्थास्य', 'स्थास्यन्ती'),
    karmaniShanacStem: null,
    ktaStem: 'स्थित',
    ktvaOrLyap: 'स्थित्वा',
    tumun: 'स्थातुम्',
    tavyaStem: 'स्थातव्य',
    aniyaStem: 'स्थानीय',
    yatNyatStem: null,
    trcStem: 'स्थातृ',
    lyut: 'स्थानम्',
  },
  pracch: {
    transitive: true,
    shatr: shatrTriplet('पृच्छ', 'पृच्छ', 'पृच्छन्ती'),
    futureShatr: shatrTriplet('प्रक्ष्य', 'प्रक्ष्य', 'प्रक्ष्यन्ती'),
    karmaniShanacStem: 'पृच्छ्यमान',
    ktaStem: 'पृष्ट',
    ktvaOrLyap: 'पृष्ट्वा',
    tumun: 'प्रष्टुम्',
    tavyaStem: 'प्रष्टव्य',
    aniyaStem: 'प्रच्छनीय',
    yatNyatStem: 'प्रच्छ्य',
    krtyaSuffix: 'ण्यत्',
    trcStem: 'प्रष्टृ',
    lyut: 'प्रच्छनम्',
  },
  upavish: {
    transitive: false,
    hasPrefix: true,
    shatr: shatrTriplet('उपविश', 'उपविश', 'उपविशन्ती'),
    futureShatr: shatrTriplet('उपवेक्ष्य', 'उपवेक्ष्य', 'उपवेक्ष्यन्ती'),
    karmaniShanacStem: null,
    ktaStem: 'उपविष्ट',
    ktvaOrLyap: 'उपविश्य',
    tumun: 'उपवेष्टुम्',
    tavyaStem: 'उपवेष्टव्य',
    aniyaStem: 'उपवेशनीय',
    yatNyatStem: null,
    trcStem: 'उपवेष्टृ',
    lyut: 'उपवेशनम्',
  },
  has: {
    transitive: false,
    shatr: shatrTriplet('हस', 'हस', 'हसन्ती'),
    futureShatr: shatrTriplet('हसिष्य', 'हसिष्य', 'हसिष्यन्ती'),
    karmaniShanacStem: null,
    ktaStem: 'हसित',
    ktvaOrLyap: 'हसित्वा',
    tumun: 'हसितुम्',
    tavyaStem: 'हसितव्य',
    aniyaStem: 'हसनीय',
    yatNyatStem: null,
    trcStem: 'हसितृ',
    lyut: 'हसनम्',
  },
  da: {
    transitive: true,
    shatr: {
      m: ['ददत्', 'ददतौ', 'ददतः'],
      f: ['ददती', 'ददत्यौ', 'ददत्यः'],
      n: ['ददत्', 'ददती', 'ददति'],
    },
    futureShatr: shatrTriplet('दास्य', 'दास्य', 'दास्यन्ती'),
    karmaniShanacStem: 'दीयमान',
    ktaStem: 'दत्त',
    ktvaOrLyap: 'दत्त्वा',
    tumun: 'दातुम्',
    tavyaStem: 'दातव्य',
    aniyaStem: 'दानीय',
    yatNyatStem: 'देय',
    krtyaSuffix: 'यत्',
    trcStem: 'दातृ',
    lyut: 'दानम्',
  },
  grah: {
    transitive: true,
    shatr: {
      m: ['गृह्णन्', 'गृह्णन्तौ', 'गृह्णन्तः'],
      f: ['गृह्णती', 'गृह्णत्यौ', 'गृह्णत्यः'],
      n: ['गृह्णत्', 'गृह्णती', 'गृह्णन्ति'],
    },
    futureShatr: shatrTriplet('ग्रहीष्य', 'ग्रहीष्य', 'ग्रहीष्यन्ती'),
    karmaniShanacStem: 'गृह्यमाण',
    ktaStem: 'गृहीत',
    ktvaOrLyap: 'गृहीत्वा',
    tumun: 'ग्रहीतुम्',
    tavyaStem: 'ग्रहीतव्य',
    aniyaStem: 'ग्रहणीय',
    yatNyatStem: 'ग्राह्य',
    krtyaSuffix: 'ण्यत्',
    trcStem: 'ग्रहीतृ',
    lyut: 'ग्रहणम्',
  },
  vad: {
    transitive: false,
    shatr: shatrTriplet('वद', 'वद', 'वदन्ती'),
    futureShatr: shatrTriplet('वदिष्य', 'वदिष्य', 'वदिष्यन्ती'),
    karmaniShanacStem: null,
    ktaStem: 'उदित',
    ktvaOrLyap: 'उदित्वा',
    tumun: 'वदितुम्',
    tavyaStem: 'वदितव्य',
    aniyaStem: 'वदनीय',
    yatNyatStem: 'वाद्य', // क्यप् (उद्य) needs a सुबन्त before it: ब्रह्मोद्यम् (3.1.106); alone it is ण्यत्
    krtyaSuffix: 'ण्यत्',
    trcStem: 'वदितृ',
    lyut: 'वदनम्',
  },
  drish: {
    transitive: true,
    shatr: shatrTriplet('पश्य', 'पश्य', 'पश्यन्ती'),
    futureShatr: shatrTriplet('द्रक्ष्य', 'द्रक्ष्य', 'द्रक्ष्यन्ती'),
    karmaniShanacStem: 'दृश्यमान',
    ktaStem: 'दृष्ट',
    ktvaOrLyap: 'दृष्ट्वा',
    tumun: 'द्रष्टुम्',
    tavyaStem: 'द्रष्टव्य',
    aniyaStem: 'दर्शनीय',
    yatNyatStem: 'दृश्य',
    krtyaSuffix: 'क्यप्',
    trcStem: 'द्रष्टृ',
    lyut: 'दर्शनम्',
  },
  kship: {
    transitive: true,
    shatr: shatrTriplet('क्षिप', 'क्षिप', 'क्षिपन्ती'),
    futureShatr: shatrTriplet('क्षेप्स्य', 'क्षेप्स्य', 'क्षेप्स्यन्ती'),
    karmaniShanacStem: 'क्षिप्यमाण',
    ktaStem: 'क्षिप्त',
    ktvaOrLyap: 'क्षिप्त्वा',
    tumun: 'क्षेप्तुम्',
    tavyaStem: 'क्षेप्तव्य',
    aniyaStem: 'क्षेपणीय',
    yatNyatStem: 'क्षेप्य',
    krtyaSuffix: 'ण्यत्',
    trcStem: 'क्षेप्तृ',
    lyut: 'क्षेपणम्',
  },
}

export function inflectAStem(stem: string, gen: StoryGender, num: Num): string {
  const m = ['ः', 'ौ', 'ाः'][num]
  const f = ['ा', 'े', 'ाः'][num]
  const n = ['म्', 'े', 'ानि'][num]
  const end = gen === 'm' ? m : gen === 'f' ? f : n
  return `${stem}${end}`
}

export function inflectKtavatu(dhatu: DhatuLite | null, ktaStem: string, gen: StoryGender, num: Num): string {
  if (gen !== 'n' && dhatu?.participle?.[gen]?.[num]?.[0]) {
    return dhatu.participle[gen][num][0]
  }
  const ends =
    gen === 'm'
      ? ['वान्', 'वन्तौ', 'वन्तः']
      : gen === 'f'
        ? ['वती', 'वत्यौ', 'वत्यः']
        : ['वत्', 'वती', 'वन्ति']
  return `${ktaStem}${ends[num]}`
}

export type ControlCapabilities = {
  enablePerson: boolean
  enableGender: boolean
  enableNumber: boolean
  enableLakara: boolean
  enableAgentPicker: boolean
  genderAppliesTo: 'agent' | 'object' | 'noun' | 'none'
}

/** Scenes whose grammatical subject is the mango itself (आम्रं पतति, आम्रं पक्वम्): person and gender are fixed. */
export type SubjectKind = 'person' | 'mango'

type ConvShape = { family?: StoryFamily; voice: StoryVoice; expr?: StoryExprId; krdanta?: KrdantaKey; lyutAgent?: string }

/**
 * Which toolbar controls take part in the output. This is the single source of truth: the toolbar disables
 * the rest, and normalizeSelection() removes them before a sentence is built, so they cannot leak into it.
 */
export function getControlCapabilities(
  verbKey: StoryVerbKey | null,
  conv: ConvShape,
  per: 'u' | 'm' | 'p',
  subjectKind: SubjectKind = verbKey === 'pat' ? 'mango' : 'person',
): ControlCapabilities {
  const mango = subjectKind === 'mango'
  const caps = (enable: Partial<ControlCapabilities>, genderAppliesTo: ControlCapabilities['genderAppliesTo']): ControlCapabilities => {
    const c = { enablePerson: false, enableGender: false, enableNumber: false, enableLakara: false, enableAgentPicker: false, ...enable }
    return { ...c, enablePerson: c.enablePerson && !mango, enableGender: c.enableGender && !mango, genderAppliesTo }
  }
  if (!verbKey) return caps({ enablePerson: true, enableGender: per === 'p' || !!conv.krdanta, enableNumber: true, enableLakara: true }, 'agent')

  const { transitive } = VERB_SPECS[verbKey]
  switch (conv.krdanta) {
    case 'having-done':
    case 'to-do':
      return caps({}, 'none')
    case 'act-of-doing':
      // पतनम्: the falling mango is the agent already, so there is no second agent to pick
      return caps({ enableAgentPicker: !mango, enableNumber: mango }, 'none')
    case 'doing':
    case 'going-to-do':
    case 'doer':
      return caps({ enableGender: true, enableNumber: true }, 'noun')
    case 'done':
      return transitive || verbKey === 'vad' ? caps({}, 'object') : caps({ enableGender: true, enableNumber: true }, 'noun')
    case 'being-done':
    case 'must-do':
    case 'should-do':
    case 'to-be-done':
      return caps({}, transitive ? 'object' : 'none')
    case 'has-done':
      return caps({ enablePerson: true, enableGender: true, enableNumber: true }, 'agent')
  }
  if (conv.expr === 'after-seeing') return caps({ enablePerson: true, enableNumber: true, enableGender: per === 'p' }, 'agent')
  if (conv.expr === 'while-seeing' || (verbKey === 'drish' && conv.expr === 'while'))
    return caps({ enablePerson: true, enableGender: true, enableNumber: true }, 'agent')
  if (conv.expr === 'while') return caps({ enableGender: true, enableNumber: true }, 'agent')
  // कर्मणि without an agent: nothing on screen for person, gender or number to describe
  if (conv.voice === 'karmani' && conv.lyutAgent === 'none') return caps({ enableLakara: true, enableAgentPicker: true }, 'object')
  return caps(
    { enablePerson: true, enableGender: per === 'p', enableNumber: true, enableLakara: true, enableAgentPicker: conv.voice === 'karmani' && !conv.expr },
    'agent',
  )
}

export type StorySelection = { per: 'u' | 'm' | 'p'; num: Num; gen: StoryGender }

/** The selection a sentence may be built from: every disabled control is replaced by the scene's default. */
export function normalizeSelection(
  verbKey: StoryVerbKey | null,
  conv: ConvShape,
  sel: StorySelection,
  subjectKind?: SubjectKind,
): StorySelection {
  const caps = getControlCapabilities(verbKey, conv, sel.per, subjectKind)
  const mango = (subjectKind ?? (verbKey === 'pat' ? 'mango' : 'person')) === 'mango'
  const per = caps.enablePerson ? sel.per : 'p'
  const gen = mango ? 'n' : caps.enableGender ? sel.gen : per === 'p' ? 'f' : 'm'
  return { per, num: caps.enableNumber ? sel.num : 0, gen: per !== 'p' && gen === 'n' ? 'm' : gen }
}

/**
 * Valency check for finite verbs. सकर्मक roots take कर्मणि, अकर्मक ones भावे (3.4.69). णिच् adds an argument (1.4.52),
 * so an अकर्मक root becomes सकर्मक: भावे is gone, and कर्मणि would need a causee this story does not show.
 * The falling mango can neither cause nor be the agent of an impersonal.
 */
export function isVoiceSupported(verbKey: StoryVerbKey, family: StoryFamily, voice: StoryVoice): boolean {
  const { transitive } = VERB_SPECS[verbKey]
  if (verbKey === 'pat') return family === 'mula' && voice === 'kartari'
  if (voice === 'kartari') return true
  return voice === 'karmani' ? transitive : !transitive && family === 'mula'
}

export type StoryAvailability = {
  hasFinite: boolean
  hasNic: boolean
  hasKarmani: boolean
  hasBhave: boolean
  disabledExprs: StoryExprId[]
  disabledKrdantas: KrdantaKey[]
}

/** What the toolbar may offer for this root: grammar first, then whether the data has the forms. */
export function storyAvailability(verbKey: StoryVerbKey | null, dhatu: DhatuLite | null, family: StoryFamily): StoryAvailability {
  if (!verbKey || !dhatu) {
    return { hasFinite: false, hasNic: false, hasKarmani: false, hasBhave: false, disabledExprs: ['wants', 'can', 'repeatedly', 'while', 'while-seeing', 'after-seeing'], disabledKrdantas: KRDANTA_LIST.map((k) => k.id) }
  }
  const d = dhatu.derived
  const hasNic = !!d?.nic && isVoiceSupported(verbKey, 'nic', 'kartari')
  const fam: StoryFamily = family === 'nic' && hasNic ? 'nic' : 'mula'
  const hasPassive = !!d?.[fam]?.passive
  return {
    hasFinite: true,
    hasNic,
    hasKarmani: hasPassive && isVoiceSupported(verbKey, fam, 'karmani'),
    hasBhave: hasPassive && isVoiceSupported(verbKey, fam, 'bhave'),
    disabledExprs: verbKey === 'has' ? [] : verbKey === 'drish' ? ['while-seeing']
      : verbKey === 'pat' ? ['wants', 'can', 'while-seeing', 'after-seeing'] : ['while-seeing', 'after-seeing'],
    disabledKrdantas: KRDANTA_LIST.filter((k) => !isKrdantaSupported(verbKey, k.id)).map((k) => k.id),
  }
}

export function isKrdantaSupported(verbKey: StoryVerbKey, k: KrdantaKey): boolean {
  const spec = VERB_SPECS[verbKey]
  if (k === 'being-done') return spec.karmaniShanacStem !== null
  if (k === 'to-be-done') return spec.yatNyatStem !== null
  if (verbKey === 'pat' && (k === 'must-do' || k === 'should-do' || k === 'doer')) return false
  return true
}

export function resolveKrdantaForm(
  verbKey: StoryVerbKey,
  dhatu: DhatuLite | null,
  k: KrdantaKey,
  gen: StoryGender,
  num: Num,
): string | null {
  const spec = VERB_SPECS[verbKey]
  switch (k) {
    case 'doing':
      return spec.shatr[gen][num]
    case 'being-done':
      return spec.karmaniShanacStem ? inflectAStem(spec.karmaniShanacStem, gen, num) : null
    case 'done':
      return inflectAStem(spec.ktaStem, gen, num)
    case 'has-done':
      return inflectKtavatu(dhatu, spec.ktaStem, gen, num)
    case 'having-done':
      return dhatu?.krdanta?.ktva?.[0] ?? spec.ktvaOrLyap
    case 'to-do':
      return dhatu?.krdanta?.tumun?.[0] ?? spec.tumun
    case 'must-do':
      return inflectAStem(spec.tavyaStem, gen, num)
    case 'should-do':
      return inflectAStem(spec.aniyaStem, gen, num)
    case 'to-be-done':
      return spec.yatNyatStem ? inflectAStem(spec.yatNyatStem, gen, num) : null
    case 'going-to-do':
      return spec.futureShatr[gen][num]
    case 'doer': {
      // trcStem ends in तृ (e.g. खादितृ -> base खादि, प्रष्टृ -> base प्रष्)
      const rootPart = spec.trcStem.slice(0, -2)
      const tChar = spec.trcStem.slice(-2, -1) // त् or ट्
      if (tChar === 'ट') {
        if (gen === 'm') return `${rootPart}${['टा', 'टारौ', 'टारः'][num]}`
        if (gen === 'f') return `${rootPart}${['ट्री', 'ट्र्यौ', 'ट्र्यः'][num]}`
        return `${rootPart}${['टृ', 'टृणी', 'टॄणि'][num]}`
      }
      if (gen === 'm') return `${rootPart}${['ता', 'तारौ', 'तारः'][num]}`
      if (gen === 'f') return `${rootPart}${['त्री', 'त्र्यौ', 'त्र्यः'][num]}`
      return `${rootPart}${['तृ', 'तृणी', 'तॄणि'][num]}`
    }
    case 'act-of-doing':
      return spec.lyut
  }
}

export function suffixFor(root: StoryVerbKey | null, meta: KrdantaMeta) {
  if (!root) return meta.saName
  if (meta.id === 'having-done') return VERB_SPECS[root].hasPrefix ? 'ल्यप्' : 'क्त्वा'
  if (meta.id === 'to-be-done') return VERB_SPECS[root].krtyaSuffix ?? '—'
  return meta.saName
}
