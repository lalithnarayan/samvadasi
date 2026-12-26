import { describe, expect, it } from 'vitest'
import type { DhatuLite } from '@/lib/grammar'
import {
  actionClipSpec,
  adjectiveLine,
  MAHESHVARA_SUTRAS,
  resolveActiveVideo,
  scrollActionAt,
  storyLine,
} from './storyData'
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
      pronoun: 'अहम् आम्रम्',
      fullDeva: 'अहम् आम्रम् खादामि',
      en: 'I eat the mango',
    })
    expect(storyLine('khad', KHAD, 'm', 1, 'f', 'lrt', 'en')).toMatchObject({
      pronoun: 'युवाम् आम्रम्',
      fullDeva: 'युवाम् आम्रम् खादिष्यथः',
      en: 'You two will eat the mango',
    })
    expect(storyLine('khad', KHAD, 'p', 2, 'f', 'lan', 'en')).toMatchObject({
      pronoun: 'ताः आम्रम्',
      fullDeva: 'ताः आम्रम् अखादन्',
      en: 'They ate the mango',
    })
  })

  it('inflects patati with mango nouns (singular, dual, plural)', () => {
    expect(storyLine('pat', PAT, 'p', 0, 'm', 'lat', 'en')).toMatchObject({
      fullDeva: 'आम्रम् पतति',
      en: 'the mango falls',
    })
    expect(storyLine('pat', PAT, 'p', 1, 'm', 'lat', 'en')).toMatchObject({
      fullDeva: 'आम्रे पततः',
      en: 'two mangoes fall',
    })
    expect(storyLine('pat', PAT, 'p', 2, 'm', 'lrt', 'en')).toMatchObject({
      fullDeva: 'आम्राणि पतिष्यन्ति',
      en: 'mangoes will fall',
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
      fullDeva: 'सा प्रसन्ना',
      stem: 'प्रस',
      end: 'न्ना',
      en: 'She is happy',
    })
    expect(adjectiveLine('happy', 'p', 1, 'm', 'lat', 'en')).toMatchObject({
      fullDeva: 'तौ प्रसन्नौ',
      stem: 'प्रस',
      end: 'न्नौ',
      en: 'They two are happy',
    })
    expect(adjectiveLine('calm', 'p', 0, 'f', 'lan', 'en')).toMatchObject({
      fullDeva: 'सा शान्ता आसीत्',
    })
  })

  it('returns localized copy and glosses for en, te, kn, and ta with person/gender agreement', () => {
    for (const lang of ['en', 'te', 'kn', 'ta'] as const) {
      expect(STORY_COPY[lang].heroTitle.length).toBeGreaterThan(5)
      expect(localizedStoryGloss(lang, 'khad', 'p', 0, 'f', 'lat').length).toBeGreaterThan(3)
      expect(localizedStoryGloss(lang, 'pat', 'p', 0, 'm', 'lat').length).toBeGreaterThan(3)
    }
    expect(localizedStoryGloss('te', 'khad', 'u', 0, 'm', 'lat')).toBe('నేను మామిడి పండును తింటున్నాను')
    expect(localizedStoryGloss('te', 'khad', 'p', 0, 'f', 'lat')).toBe('ఆమె మామిడి పండును తింటోంది')
    expect(localizedStoryGloss('te', 'khad', 'p', 0, 'm', 'lat')).toBe('అతను మామిడి పండును తింటున్నాడు')
    expect(localizedStoryGloss('kn', 'khad', 'u', 0, 'm', 'lat')).toBe('ನಾನು ಮಾವಿನ ಹಣ್ಣನ್ನು ತಿನ್ನುತ್ತೇನೆ')
    expect(localizedStoryGloss('ta', 'khad', 'u', 0, 'm', 'lat')).toBe('நான் மாம்பழத்தை சாப்பிடுகிறேன்')
    expect(localizedStoryGloss('en', 'da', 'p', 0, 'f', 'lat')).toBe('She gives to him')
    expect(localizedStoryGloss('en', 'da', 'p', 0, 'm', 'lat')).toBe('He gives to her')
    expect(localizedStoryGloss('en', 'kship', 'p', 0, 'f', 'lat')).toBe('She throws the seed')
    expect(adjectiveLine('calm', 'p', 0, 'f', 'lat', 'te').en).toBe('ఆమె శాంతంగా ఉంది')
    expect(adjectiveLine('calm', 'p', 0, 'm', 'lat', 'te').en).toBe('అతను శాంతంగా ఉన్నాడు')
  })
})
