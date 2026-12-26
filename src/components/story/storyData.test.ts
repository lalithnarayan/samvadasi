import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { DhatuLite, Num } from '@/lib/grammar'
import { toScript } from '@/lib/grammar'
import {
  STORY_SLUGS,
  actionClipSpec,
  adjectiveLine,
  MAHESHVARA_SUTRAS,
  resolveActiveVideo,
  scrollActionAt,
  storyLine,
  type ConvModeSelection,
  type StoryGender,
  type StoryPerson,
  type StoryVerbKey,
  type StoryWhen,
} from './storyData'
import { KRDANTA_LIST, VERB_SPECS, getControlCapabilities, isKrdantaSupported, isVoiceSupported } from './storyKrdanta'
import { localizedStoryGloss, STORY_COPY } from './storyI18n'

function mockDhatu(slug: string, root: string, lat: string[], lan: string[], lrt: string[]): DhatuLite {
  const pad9 = (arr: string[]) => [
    [arr[0]], [arr[1] || arr[0]], [arr[2] || arr[0]],
    [arr[3] || arr[0]], [arr[4] || arr[0]], [arr[5] || arr[0]],
    [arr[6] || arr[0]], [arr[7] || arr[0]], [arr[8] || arr[0]],
  ]
  return {
    id: 1,
    slug,
    root,
    display: root,
    meaning_en: '',
    artha_sa: '',
    gana: 1,
    code: slug,
    padas: ['P'],
    preferredPada: 'P',
    forms: {
      lat: { P: pad9(lat) },
      lan: { P: pad9(lan) },
      lrt: { P: pad9(lrt) },
    },
    participle: null,
    overrides: [],
  }
}

const KHAD = mockDhatu(
  '01.0051',
  'खाद्',
  ['खादति', 'खादतः', 'खादन्ति', 'खादसि', 'खादथः', 'खादथ', 'खादामि', 'खादावः', 'खादामः'],
  ['अखादत्', 'अखादताम्', 'अखादन्', 'अखादः', 'अखादतम्', 'अखादत', 'अखादम्', 'अखादाव', 'अखादाम'],
  ['खादिष्यति', 'खादिष्यतः', 'खादिष्यन्ति', 'खादिष्यसि', 'खादिष्यथः', 'खादिष्यथ', 'खादिष्यामि', 'खादिष्यावः', 'खादिष्यामः'],
)

const PAT = mockDhatu(
  '01.0979',
  'पत्',
  ['पतति', 'पततः', 'पतन्ति'],
  ['अपतत्', 'अपतताम्', 'अपतन्'],
  ['पतिष्यति', 'पतिष्यतः', 'पतिष्यन्ति'],
)

describe('storyData & storyI18n', () => {
  it('contains all 14 Maheshvara sutras', () => {
    expect(MAHESHVARA_SUTRAS).toHaveLength(14)
    expect(MAHESHVARA_SUTRAS[0]).toBe('अइउण् ।')
    expect(MAHESHVARA_SUTRAS[13]).toBe('हल् ।')
  })

  it('conjugates khād with unjoined pronouns across person, number, and tense', () => {
    expect(storyLine('khad', KHAD, 'u', 0, 'm', 'lat', 'en')).toMatchObject({
      fullDeva: 'अहम् आम्रं खादामि।',
      en: 'I eat the mango.',
    })
    expect(storyLine('khad', KHAD, 'm', 1, 'f', 'lrt', 'en')).toMatchObject({
      fullDeva: 'युवाम् आम्रं खादिष्यथः।',
      en: 'You two will eat the mango.',
    })
    expect(storyLine('khad', KHAD, 'p', 2, 'f', 'lan', 'en')).toMatchObject({
      fullDeva: 'ताः आम्रम् अखादन्।',
      en: 'They ate the mango.',
    })
  })

  it('inflects patati with mango nouns (singular, dual, plural)', () => {
    expect(storyLine('pat', PAT, 'p', 0, 'm', 'lat', 'en')).toMatchObject({
      fullDeva: 'आम्रं पतति।',
      en: 'The mango falls.',
    })
    expect(storyLine('pat', PAT, 'p', 1, 'm', 'lat', 'en')).toMatchObject({
      fullDeva: 'आम्रे पततः।',
      en: 'Two mangoes fall.',
    })
    expect(storyLine('pat', PAT, 'p', 2, 'm', 'lrt', 'en')).toMatchObject({
      fullDeva: 'आम्राणि पतिष्यन्ति।',
      en: 'Mangoes will fall.',
    })
  })

  it('syncs eat and give clips with speaker gender', () => {
    expect(actionClipSpec('eat', 'p', 'm')).toMatchObject({ video: 'eat-loop', start: 0.0, end: 0.28 })
    expect(actionClipSpec('eat', 'p', 'f')).toMatchObject({ video: 'eat-loop', start: 0.5, end: 0.75 })
    expect(actionClipSpec('give', 'p', 'm')).toMatchObject({ video: 'eat-loop', start: 0.28, end: 0.5 })
    expect(actionClipSpec('give', 'p', 'f')).toMatchObject({ video: 'give', start: 0.28, end: 1.0 })
  })

  it('maps scroll progress cleanly across all video scenes without gaps', () => {
    expect(scrollActionAt(0.16)).toBe('talk')
    expect(scrollActionAt(0.28)).toBe('fall')
    expect(scrollActionAt(0.55)).toBe('throw')
    expect(resolveActiveVideo(0.05, null)).toBe('top')
    expect(resolveActiveVideo(0.65, null)).toBe('couple-transition')
    expect(resolveActiveVideo(0.75, null)).toBe('blue')
    expect(resolveActiveVideo(0.84, null)).toBe('pavillion-transition')
    expect(resolveActiveVideo(0.95, null)).toBe('pavillion')
  })

  it('inflects Couple 2 adjectives across gender, number, and tense without dotted circles', () => {
    expect(adjectiveLine('happy', 'p', 0, 'f', 'lat', 'en')).toMatchObject({
      fullDeva: 'सा प्रसन्ना।',
      en: 'She is happy',
    })
    expect(adjectiveLine('happy', 'p', 1, 'm', 'lat', 'en')).toMatchObject({
      fullDeva: 'तौ प्रसन्नौ।',
      en: 'They two are happy',
    })
    expect(adjectiveLine('calm', 'p', 0, 'f', 'lan', 'en')).toMatchObject({
      fullDeva: 'सा शान्ता आसीत्।',
    })
  })

  it('returns localized copy and glosses for en, te, kn, and ta with person/gender agreement', () => {
    for (const lang of ['en', 'te', 'kn', 'ta'] as const) {
      expect(STORY_COPY[lang].heroTitle.length).toBeGreaterThan(5)
      expect(localizedStoryGloss(lang, 'khad', 'p', 0, 'f', 'lat').length).toBeGreaterThan(3)
      expect(localizedStoryGloss(lang, 'pat', 'p', 0, 'm', 'lat').length).toBeGreaterThan(3)
    }
    expect(localizedStoryGloss('te', 'khad', 'u', 0, 'm', 'lat')).toBe('నేను మామిడి పండును తింటాను')
    expect(localizedStoryGloss('te', 'khad', 'p', 0, 'f', 'lat')).toBe('ఆమె మామిడి పండును తింటుంది')
    expect(localizedStoryGloss('te', 'khad', 'p', 0, 'm', 'lat')).toBe('అతను మామిడి పండును తింటాడు')
    expect(localizedStoryGloss('te', 'khad', 'p', 0, 'f', 'vidhi')).toBe('ఆమె మామిడి పండును తినాలి')
    expect(localizedStoryGloss('en', 'khad', 'p', 0, 'f', 'vidhi')).toBe('She should eat the mango.')
    expect(localizedStoryGloss('kn', 'khad', 'u', 0, 'm', 'lat')).toBe('ನಾನು ಮಾವಿನ ಹಣ್ಣನ್ನು ತಿನ್ನುತ್ತೇನೆ')
    expect(localizedStoryGloss('ta', 'khad', 'u', 0, 'm', 'lat')).toBe('நான் மாம்பழத்தைச் சாப்பிடுகிறேன்')
    expect(localizedStoryGloss('en', 'da', 'p', 0, 'f', 'lat')).toBe('She gives the mango to him.')
    expect(localizedStoryGloss('en', 'da', 'p', 0, 'm', 'lat')).toBe('He gives the mango to her.')
    expect(localizedStoryGloss('en', 'kship', 'p', 0, 'f', 'lat')).toBe('She throws the seed.')
    expect(adjectiveLine('calm', 'p', 0, 'f', 'lat', 'te').en).toBe('ఆమె శాంతంగా ఉంది')
    expect(adjectiveLine('calm', 'p', 0, 'm', 'lat', 'te').en).toBe('అతను శాంతంగా ఉన్నాడు')
    expect(localizedStoryGloss('en', 'khad', 'p', 0, 'f', 'lat', { family: 'mula', voice: 'karmani' })).toBe('The mango is eaten by her.')
    expect(localizedStoryGloss('te', 'khad', 'p', 0, 'f', 'lat', { family: 'mula', voice: 'karmani' })).toBe('ఆమె చేత మామిడి పండు తినబడుతుంది · కర్మణి')
    expect(localizedStoryGloss('kn', 'khad', 'p', 0, 'f', 'lat', { family: 'mula', voice: 'karmani' })).toBe('ಅವಳಿಂದ ಮಾವಿನ ಹಣ್ಣು ತಿನ್ನಲ್ಪಡುತ್ತದೆ · ಕರ್ಮಣಿ')
    expect(localizedStoryGloss('ta', 'khad', 'p', 0, 'f', 'lat', { family: 'mula', voice: 'karmani' })).toBe('அவளால் மாம்பழம் சாப்பிடப்படுகிறது · செயப்பாட்டு')
    expect(localizedStoryGloss('te', 'khad', 'p', 0, 'f', 'lat', { family: 'mula', voice: 'kartari', expr: 'wants' })).toBe('ఆమె మామిడి పండును తినాలనుకుంటుంది · తుమున్ + ఇష్')
    expect(localizedStoryGloss('en', 'khad', 'p', 0, 'f', 'lat', { family: 'mula', voice: 'kartari', expr: 'can' })).toBe('She can eat the mango.')
  })

  it('passes all 14 mango-catching acceptance-test examples and action-noun variants', async () => {
    const { resolveKrdantaForm, isKrdantaSupported } = await import('./storyKrdanta')
    const GRAH: DhatuLite = {
      ...mockDhatu(
        '09.0071',
        'ग्रह्',
        ['गृह्णाति', 'गृह्णीतः', 'गृह्णन्ति', 'गृह्णासि', 'गृह्णीथः', 'गृह्णीथ', 'गृह्णामि', 'गृह्णीवः', 'गृह्णीमः'],
        ['अगृह्णात्', 'अगृह्णीताम्', 'अगृह्णन्', 'अगृह्णाः', 'अगृह्णीतम्', 'अगृह्णीत', 'अगृह्णाम्', 'अगृह्णीव', 'अगृह्णीम'],
        ['ग्रहीष्यति', 'ग्रहीष्यतः', 'ग्रहीष्यन्ति', 'ग्रहीष्यसि', 'ग्रहीष्यथः', 'ग्रहीष्यथ', 'ग्रहीष्यामि', 'ग्रहीष्यावः', 'ग्रहीष्यामः'],
      ),
      participle: {
        kta: ['गृहीत'],
        m: [['गृहीतवान्'], ['गृहीतवन्तौ'], ['गृहीतवन्तः']],
        f: [['गृहीतवती'], ['गृहीतवत्यौ'], ['गृहीतवत्यः']],
      },
      krdanta: {
        ktva: ['गृहीत्वा'],
        tumun: ['ग्रहीतुम्'],
        shatr: ['गृह्णन्'],
        tavya: ['ग्रहीतव्यम्'],
        aniya: ['ग्रहणीयम्'],
      },
    }

    expect(storyLine('grah', GRAH, 'u', 0, 'm', 'lat', 'en')?.fullDeva).toBe('अहम् आम्रं गृह्णामि।')
    expect(storyLine('grah', GRAH, 'u', 0, 'm', 'lat', 'en', { family: 'mula', voice: 'kartari', krdanta: 'doing' })).toMatchObject({ fullDeva: 'आम्रं गृह्णन्', en: 'Catching the mango (masculine)', kind: 'phrase' })
    expect(storyLine('grah', GRAH, 'u', 0, 'f', 'lat', 'en', { family: 'mula', voice: 'kartari', krdanta: 'doing' })).toMatchObject({ fullDeva: 'आम्रं गृह्णती', en: 'Catching the mango (feminine)', kind: 'phrase' })
    expect(storyLine('grah', GRAH, 'u', 0, 'm', 'lat', 'en', { family: 'mula', voice: 'kartari', krdanta: 'being-done' })).toMatchObject({ fullDeva: 'गृह्यमाणम् आम्रम्', en: 'The mango being caught', kind: 'phrase' })
    expect(storyLine('grah', GRAH, 'u', 0, 'm', 'lat', 'en', { family: 'mula', voice: 'kartari', krdanta: 'done' })).toMatchObject({ fullDeva: 'गृहीतम् आम्रम्', en: 'The mango that has been caught', kind: 'phrase' })
    expect(storyLine('grah', GRAH, 'u', 0, 'm', 'lat', 'en', { family: 'mula', voice: 'kartari', krdanta: 'has-done' })).toMatchObject({ fullDeva: 'अहम् आम्रं गृहीतवान्।', en: 'I have caught the mango.', kind: 'sentence' })
    expect(storyLine('grah', GRAH, 'u', 0, 'f', 'lat', 'en', { family: 'mula', voice: 'kartari', krdanta: 'has-done' })).toMatchObject({ fullDeva: 'अहम् आम्रं गृहीतवती।', en: 'I have caught the mango.', kind: 'sentence' })
    expect(storyLine('grah', GRAH, 'u', 0, 'm', 'lat', 'en', { family: 'mula', voice: 'kartari', krdanta: 'having-done' })).toMatchObject({ fullDeva: 'आम्रं गृहीत्वा', en: 'Having caught the mango', kind: 'phrase' })
    expect(storyLine('grah', GRAH, 'u', 0, 'm', 'lat', 'en', { family: 'mula', voice: 'kartari', krdanta: 'to-do' })).toMatchObject({ fullDeva: 'आम्रं ग्रहीतुम्', en: 'To catch the mango', kind: 'phrase' })
    expect(storyLine('grah', GRAH, 'u', 0, 'm', 'lat', 'en', { family: 'mula', voice: 'kartari', krdanta: 'must-do' })).toMatchObject({ fullDeva: 'आम्रं ग्रहीतव्यम्।', en: 'The mango must be caught.', kind: 'sentence' })
    expect(storyLine('grah', GRAH, 'u', 0, 'm', 'lat', 'en', { family: 'mula', voice: 'kartari', expr: 'wants' })).toMatchObject({ fullDeva: 'अहम् आम्रं ग्रहीतुम् इच्छामि।', en: 'I want to catch the mango.', kind: 'sentence' })
    expect(storyLine('grah', GRAH, 'u', 0, 'm', 'lat', 'en', { family: 'mula', voice: 'kartari', expr: 'can' })).toMatchObject({ fullDeva: 'अहम् आम्रं ग्रहीतुं शक्नोमि।', en: 'I can catch the mango.', kind: 'sentence' })
    expect(storyLine('grah', GRAH, 'u', 0, 'm', 'lat', 'en', { family: 'mula', voice: 'kartari', krdanta: 'doer' })).toMatchObject({ fullDeva: 'आम्रस्य ग्रहीता', en: 'The catcher of the mango', kind: 'noun' })
    expect(storyLine('grah', GRAH, 'u', 0, 'm', 'lat', 'en', { family: 'mula', voice: 'kartari', krdanta: 'act-of-doing', lyutAgent: 'none' })).toMatchObject({ fullDeva: 'आम्रस्य ग्रहणम्', en: 'The act of catching the mango', kind: 'noun' })
    expect(storyLine('grah', GRAH, 'u', 0, 'm', 'lat', 'en', { family: 'mula', voice: 'kartari', krdanta: 'act-of-doing', lyutAgent: 'me' })).toMatchObject({ fullDeva: 'मया आम्रस्य ग्रहणम्', en: 'The act of catching the mango by me', kind: 'noun' })
    expect(storyLine('grah', GRAH, 'u', 0, 'm', 'lat', 'en', { family: 'mula', voice: 'kartari', krdanta: 'act-of-doing', lyutAgent: 'her' })).toMatchObject({ fullDeva: 'तया आम्रस्य ग्रहणम्', en: 'The act of catching the mango by her', kind: 'noun' })
    expect(storyLine('grah', GRAH, 'u', 0, 'm', 'lat', 'en', { family: 'mula', voice: 'kartari', krdanta: 'act-of-doing', lyutAgent: 'us' })).toMatchObject({ fullDeva: 'अस्माभिः आम्रस्य ग्रहणम्', en: 'The act of catching the mango by us', kind: 'noun' })

    expect(resolveKrdantaForm('upavish', null, 'having-done', 'm', 0)).toBe('उपविश्य')
    expect(isKrdantaSupported('pat', 'being-done')).toBe(false)
    expect(isKrdantaSupported('khad', 'being-done')).toBe(true)
  })

  it('validates representative Vidyut-backed examples and enumerates all combinations without duplication or invalid agreement', () => {
    const raw = JSON.parse(readFileSync('data/generated/dhatus.json', 'utf8'))
    const all: DhatuLite[] = Array.isArray(raw) ? raw : Object.values(raw.dhatus || raw)
    const bySlug = new Map(all.map((d) => [d.slug, d]))

    const khad = bySlug.get(STORY_SLUGS.khad)!
    const grah = bySlug.get(STORY_SLUGS.grah)!
    const pat = bySlug.get(STORY_SLUGS.pat)!
    const da = bySlug.get(STORY_SLUGS.da)!

    // Representative examples (Section 4)
    expect(storyLine('khad', khad, 'p', 0, 'f', 'lat', 'en')?.fullDeva).toBe('सा आम्रं खादति।')
    expect(storyLine('grah', grah, 'p', 0, 'm', 'lat', 'en')?.fullDeva).toBe('सः आम्रं गृह्णाति।')
    expect(storyLine('pat', pat, 'p', 0, 'n', 'lat', 'en')?.fullDeva).toBe('आम्रं पतति।')
    expect(storyLine('da', da, 'p', 0, 'f', 'lat', 'en')).toMatchObject({
      fullDeva: 'सा तस्मै आम्रं ददाति।',
      en: 'She gives the mango to him.',
    })
    expect(storyLine('khad', khad, 'p', 0, 'f', 'lat', 'en', { family: 'mula', voice: 'karmani', lyutAgent: 'none' })).toMatchObject({
      fullDeva: 'आम्रं खाद्यते।',
      en: 'The mango is eaten.',
    })
    expect(storyLine('khad', khad, 'p', 0, 'f', 'lat', 'en', { family: 'mula', voice: 'kartari', krdanta: 'being-done' })?.fullDeva).toBe('खाद्यमानम् आम्रम्')
    expect(storyLine('khad', khad, 'p', 0, 'f', 'lat', 'en', { family: 'mula', voice: 'kartari', krdanta: 'done' })?.fullDeva).toBe('खादितम् आम्रम्')
    expect(storyLine('khad', khad, 'p', 0, 'f', 'lat', 'en', { family: 'mula', voice: 'kartari', krdanta: 'has-done' })?.fullDeva).toBe('सा आम्रं खादितवती।')
    expect(storyLine('khad', khad, 'p', 0, 'f', 'lat', 'en', { family: 'mula', voice: 'kartari', krdanta: 'having-done' })?.fullDeva).toBe('आम्रं खादित्वा')
    expect(storyLine('khad', khad, 'p', 0, 'f', 'lat', 'en', { family: 'mula', voice: 'kartari', krdanta: 'to-do' })?.fullDeva).toBe('आम्रं खादितुम्')
    expect(storyLine('khad', khad, 'p', 0, 'f', 'lat', 'en', { family: 'mula', voice: 'kartari', krdanta: 'must-do' })?.fullDeva).toBe('आम्रं खादितव्यम्।')
    expect(storyLine('khad', khad, 'p', 0, 'f', 'lat', 'en', { family: 'mula', voice: 'kartari', expr: 'wants' })?.fullDeva).toBe('सा आम्रं खादितुम् इच्छति।')
    expect(storyLine('khad', khad, 'p', 0, 'f', 'lat', 'en', { family: 'mula', voice: 'kartari', expr: 'can' })?.fullDeva).toBe('सा आम्रं खादितुं शक्नोति।')
    expect(storyLine('khad', khad, 'p', 0, 'f', 'lat', 'en', { family: 'mula', voice: 'kartari', krdanta: 'act-of-doing', lyutAgent: 'none' })?.fullDeva).toBe('आम्रस्य खादनम्')
    expect(storyLine('khad', khad, 'p', 0, 'f', 'lat', 'en', { family: 'mula', voice: 'kartari', krdanta: 'act-of-doing', lyutAgent: 'her' })?.fullDeva).toBe('तया आम्रस्य खादनम्')

    // Programmatic matrix across all 11 roots
    const verbs = Object.keys(STORY_SLUGS) as StoryVerbKey[]
    const persons: StoryPerson[] = ['u', 'm', 'p']
    const nums: Num[] = [0, 1, 2]
    const gens: StoryGender[] = ['m', 'f', 'n']
    const whens: StoryWhen[] = ['lat', 'lan', 'lrt', 'lot', 'vidhi']
    const modes: ConvModeSelection[] = [
      { family: 'mula', voice: 'kartari' },
      { family: 'nic', voice: 'kartari' },
      { family: 'mula', voice: 'karmani' },
      { family: 'mula', voice: 'bhave' },
      { family: 'mula', voice: 'kartari', expr: 'wants' },
      { family: 'mula', voice: 'kartari', expr: 'can' },
      { family: 'mula', voice: 'kartari', expr: 'repeatedly' },
      { family: 'mula', voice: 'kartari', expr: 'while' },
      ...KRDANTA_LIST.map((k): ConvModeSelection => ({ family: 'mula', voice: 'kartari', krdanta: k.id })),
    ]

    let checked = 0
    for (const vKey of verbs) {
      const dhatu = bySlug.get(STORY_SLUGS[vKey]) ?? null
      expect(dhatu).toBeTruthy()
      const spec = VERB_SPECS[vKey]
      if (dhatu?.krdanta?.ktva?.[0]) expect(spec.ktvaOrLyap).toBe(dhatu.krdanta.ktva[0])
      if (dhatu?.krdanta?.tumun?.[0]) expect(spec.tumun).toBe(dhatu.krdanta.tumun[0])
      if (dhatu?.krdanta?.shatr?.[0]) expect(spec.shatr.m[0]).toBe(dhatu.krdanta.shatr[0])
      if (dhatu?.participle?.kta?.[0]) expect(spec.ktaStem).toBe(dhatu.participle.kta[0])
      if (dhatu?.krdanta?.tavya?.[0]) expect(`${spec.tavyaStem}म्`).toBe(dhatu.krdanta.tavya[0])
      if (dhatu?.krdanta?.aniya?.[0]) expect(`${spec.aniyaStem}म्`).toBe(dhatu.krdanta.aniya[0])

      for (const mode of modes) {
        for (const per of persons) {
          for (const num of nums) {
            for (const gen of gens) {
              for (const when of whens) {
                const out = storyLine(vKey, dhatu, per, num, gen, when, 'en', mode)
                checked++
                if (!out) {
                  // Must only be null when grammatically incompatible / unavailable in Vidyut
                  const incompatible =
                    !isVoiceSupported(vKey, mode.family, mode.voice) ||
                    (vKey === 'pat' && (mode.expr === 'wants' || mode.expr === 'can')) ||
                    (mode.family === 'nic' && !dhatu?.derived?.nic) ||
                    ((mode.voice === 'karmani' || mode.voice === 'bhave') && !dhatu?.derived?.mula?.passive) ||
                    (mode.krdanta ? !isKrdantaSupported(vKey, mode.krdanta) : false)
                  expect(incompatible).toBe(true)
                  continue
                }
                // Canonical tokens must exactly equal fullDeva
                expect(out.tokens.map((t) => t.deva).join(' ')).toBe(out.fullDeva)
                // No duplicated adjacent words
                for (let i = 1; i < out.tokens.length; i++) {
                  expect(out.tokens[i].deva).not.toBe(out.tokens[i - 1].deva)
                }
                // Sentence punctuation consistency
                if (out.kind === 'sentence') expect(out.fullDeva.endsWith('।')).toBe(true)
                else expect(out.fullDeva.endsWith('।')).toBe(false)
                // No dotted circles in any Indic script rendering
                for (const sc of ['telu', 'knda', 'taml'] as const) {
                  expect(toScript(out.fullDeva, sc)).not.toContain('◌')
                }
                expect(out.en.length).toBeGreaterThan(2)
                for (const l of ['te', 'kn', 'ta'] as const) {
                  const locGloss = localizedStoryGloss(l, vKey, per, num, gen, when, mode)
                  expect(locGloss.length).toBeGreaterThan(2)
                  expect(locGloss).not.toContain('undefined')
                }
              }
            }
          }
        }
      }
    }
    expect(checked).toBeGreaterThan(4000)

    // Control capabilities checks
    expect(getControlCapabilities('grah', { voice: 'kartari', krdanta: 'having-done' }, 'u')).toMatchObject({
      enablePerson: false,
      enableGender: false,
      enableNumber: false,
      enableLakara: false,
    })
    expect(getControlCapabilities('grah', { voice: 'kartari', krdanta: 'act-of-doing' }, 'u')).toMatchObject({
      enablePerson: false,
      enableGender: false,
      enableNumber: false,
      enableLakara: false,
      enableAgentPicker: true,
    })
  })
})
