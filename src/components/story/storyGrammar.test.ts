/**
 * Grammar regressions for the landing page, judged against scripts/grammar-audit/oracle.json (Vidyut) and
 * hand-checked sentences, never against the engine's own output. The exhaustive run is
 * `npx tsx scripts/grammar-audit/audit.mts`; see SANSKRIT_GRAMMAR_AUDIT.md.
 */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { toScript, type DhatuLite, type Num } from '@/lib/grammar'
import {
  COUPLE2_ITEMS, STORY_SLUGS, replyForm, adjectiveLine, pairedStoryLine, praiseLine, sanitizeConv, storyLine,
  type ConvModeSelection, type StoryGender, type StoryPerson, type StoryVerbKey, type StoryWhen,
} from './storyData'
import { convExampleTip } from './storyI18n'
import { KRDANTA_LIST, getControlCapabilities, normalizeSelection, storyAvailability } from './storyKrdanta'

const oracle = JSON.parse(readFileSync('scripts/grammar-audit/oracle.json', 'utf8'))
const bySlug = new Map<string, DhatuLite>(JSON.parse(readFileSync('data/generated/dhatus.json', 'utf8')).dhatus.map((d: DhatuLite) => [d.slug, d]))
const verb = (k: StoryVerbKey) => bySlug.get(STORY_SLUGS[k])!

const VERBS = Object.keys(STORY_SLUGS) as StoryVerbKey[]
const PERS: StoryPerson[] = ['u', 'm', 'p']
const NUMS: Num[] = [0, 1, 2]
const GENS: StoryGender[] = ['m', 'f', 'n']
const WHENS: StoryWhen[] = ['lat', 'lan', 'lrt', 'lot', 'vidhi']
const active = { family: 'mula', voice: 'kartari' } as const
const CONVS: ConvModeSelection[] = [
  ...(['mula', 'nic'] as const).flatMap((family) => (['kartari', 'karmani', 'bhave'] as const).flatMap((voice): ConvModeSelection[] =>
    voice === 'karmani' ? [{ family, voice }, { family, voice, lyutAgent: 'none' }] : [{ family, voice }])),
  ...(['wants', 'can', 'repeatedly', 'while'] as const).map((expr) => ({ ...active, expr })),
  ...KRDANTA_LIST.map((k) => ({ ...active, krdanta: k.id })),
  ...(['me', 'you', 'him', 'her', 'us'] as const).map((lyutAgent) => ({ ...active, krdanta: 'act-of-doing' as const, lyutAgent })),
]
const say = (k: StoryVerbKey, conv: Partial<ConvModeSelection> = {}, per: StoryPerson = 'p', num: Num = 0, gen: StoryGender = 'f', when: StoryWhen = 'lat') =>
  storyLine(k, verb(k), per, num, gen, when, 'en', { ...active, ...conv })?.fullDeva ?? null

describe('landing page grammar', () => {
  it.each<[string, string | null, string | null]>([
    ['finite', say('khad'), 'सा आम्रं खादति।'],
    ['passive, no agent', say('khad', { voice: 'karmani', lyutAgent: 'none' }), 'आम्रं खाद्यते।'],
    ['doing, feminine', say('khad', { krdanta: 'doing' }), 'आम्रं खादन्ती'],
    ['doing, masculine', say('khad', { krdanta: 'doing' }, 'p', 0, 'm'), 'आम्रं खादन्'],
    ['while doing is a sentence', say('khad', { expr: 'while' }), 'सा आम्रं खादन्ती हसति।'],
    ['action noun, no agent: object once', say('khad', { krdanta: 'act-of-doing' }), 'आम्रस्य खादनम्'],
    ['action noun with agent (2.3.66)', say('khad', { krdanta: 'act-of-doing', lyutAgent: 'her' }), 'तया आम्रस्य खादनम्'],
    ['catching always has its object', say('grah', { krdanta: 'act-of-doing', lyutAgent: 'me' }), 'मया आम्रस्य ग्रहणम्'],
    ['intransitive action noun: genitive agent (2.3.65)', say('has', { krdanta: 'act-of-doing', lyutAgent: 'me' }), 'मम हसनम्'],
    ['give', say('da'), 'सा तस्मै आम्रं ददाति।'],
    ['fall', say('pat', {}, 'p', 0, 'n'), 'आम्रं पतति।'],
    ['fall repeatedly', say('pat', { expr: 'repeatedly' }, 'p', 0, 'n'), 'आम्रं पुनः पुनः पतति।'],
    ['a request is not a blessing (7.1.35)', say('khad', {}, 'p', 0, 'f', 'lot'), 'सा आम्रं खादतु।'],
    ['a request to you', say('khad', {}, 'm', 0, 'm', 'lot'), 'त्वम् आम्रं खाद।'],
    ['passive participle agrees with a nominative patient', say('drish', { krdanta: 'being-done' }), 'दृश्यमानः सः'],
    ['gerundive of वद् without उपपद (3.1.106)', say('vad', { krdanta: 'to-be-done' }), 'वाद्यम्।'],
    ['no impersonal causative (1.4.52)', say('has', { family: 'nic', voice: 'bhave' }), null],
    ['the mango is not a causer', say('pat', { family: 'nic' }), null],
  ])('%s', (_, actual, expected) => expect(actual).toBe(expected))

  it('takes every finite form from the paradigm Vidyut derives', () => {
    const wrong: string[] = []
    for (const k of VERBS) for (const family of ['mula', 'nic'] as const) for (const when of WHENS) for (const per of PERS) for (const num of NUMS) {
      const out = storyLine(k, verb(k), per, num, 'm', when, 'en', { family, voice: 'kartari' })
      if (!out) continue
      const word = out.tokens.at(-1)!.deva.replace('।', '')
      const table = family === 'nic' ? oracle.roots[k].nic.kartari : oracle.roots[k].kartari
      const { P, A } = table[when][k === 'pat' ? 'p' : per][num]
      if (![...P, ...A].some((f: string) => f === word || f.replace(/म्$/, 'ं') === word)) wrong.push(`${k} ${family} ${when} ${per}${num}: ${word}`)
      if (when === 'lot' && word.endsWith('तात्')) wrong.push(`${k}: ${word} is a blessing`)
    }
    expect(wrong).toEqual([])
  })

  it('never lets a disabled control change the Sanskrit or the translation', () => {
    const leaks: string[] = []
    for (const k of VERBS) for (const conv of CONVS) for (const lang of ['en', 'te', 'kn', 'ta'] as const) for (const per of PERS) {
      const at = (p: StoryPerson, n: Num, g: StoryGender, w: StoryWhen) => {
        const o = storyLine(k, verb(k), p, n, g, w, lang, conv)
        return o && `${o.fullDeva} ‖ ${o.en}`
      }
      const caps = getControlCapabilities(k, conv, per)
      const seen = (xs: (string | null)[]) => new Set(xs).size
      const id = `${k} ${JSON.stringify(conv)} ${lang} ${per}`
      if (!caps.enablePerson && seen(PERS.map((p) => at(p, 0, 'm', 'lat'))) > 1) leaks.push(`${id} person`)
      if (!caps.enableNumber && seen(NUMS.map((n) => at(per, n, 'm', 'lat'))) > 1) leaks.push(`${id} number`)
      if (!caps.enableGender && seen(GENS.map((g) => at(per, 0, g, 'lat'))) > 1) leaks.push(`${id} gender`)
      if (!caps.enableLakara && seen(WHENS.map((w) => at(per, 0, 'm', w))) > 1) leaks.push(`${id} tense`)
    }
    expect(leaks).toEqual([])
  })

  it('normalising a selection twice changes nothing', () => {
    for (const k of [...VERBS, null]) for (const conv of CONVS) for (const per of PERS) for (const num of NUMS) for (const gen of GENS) {
      const once = normalizeSelection(k, conv, { per, num, gen })
      expect(normalizeSelection(k, conv, once)).toEqual(once)
    }
  })

  it('offers exactly the constructions it can build', () => {
    for (const k of VERBS) for (const conv of CONVS) {
      if (sanitizeConv(k, verb(k), conv).krdanta !== conv.krdanta) expect(say(k, conv)).toBeNull()
      expect(storyLine(k, verb(k), 'p', 0, 'f', 'lat', 'en', sanitizeConv(k, verb(k), conv))).not.toBeNull()
    }
    expect(storyAvailability('has', verb('has'), 'nic').hasBhave).toBe(false)
    expect(COUPLE2_ITEMS.find((x) => x.id === 'praise')?.verbKey).toBeUndefined()
  })

  it('builds well-formed output: no word twice, danda only on sentences, highlight equal to the word', () => {
    for (const k of VERBS) for (const conv of CONVS) for (const num of NUMS) for (const gen of GENS) {
      const o = storyLine(k, verb(k), 'p', num, gen, 'lat', 'en', conv)
      if (!o) continue
      const words = o.tokens.map((t) => t.deva)
      expect(new Set(words).size, o.fullDeva).toBe(words.length)
      expect(o.fullDeva.endsWith('।')).toBe(o.kind === 'sentence')
      for (const t of o.tokens) if (t.stemDeva !== undefined) expect(`${t.stemDeva}${t.endDeva}`).toBe(t.deva)
    }
  })

  it('keeps Devanagari out of Telugu, Kannada and Tamil translations', () => {
    for (const k of VERBS) for (const conv of CONVS) for (const lang of ['te', 'kn', 'ta'] as const) for (const when of WHENS)
      expect(storyLine(k, verb(k), 'p', 0, 'f', when, lang, conv)?.en ?? '').not.toMatch(/[\u0900-\u0963\u0966-\u097f]|undefined/)
  })

  it('agrees adjectives and praise with what the toolbar shows', () => {
    expect(adjectiveLine('happy', 'p', 0, 'n', 'lat', 'en')?.fullDeva).toBe('तत् प्रसन्नम्।')
    expect(adjectiveLine('sweet', 'u', 2, 'm', 'lat', 'en')?.fullDeva).toBe('आम्राणि मधुराणि।')
    expect(praiseLine('p', 0, 'n', 'lat', 'en')?.fullDeva).toMatch(/^तत् /)
    expect(pairedStoryLine('da', verb('drish'), verb('grah'), verb('has'), 'p', 0, 'f', 'lot', 'en')?.fullDeva).toBe('सः गृह्णातु।')
  })

  it('joins the words of the examples and marks the causee (2.3.18)', () => {
    expect(convExampleTip('en', { family: 'nic', voice: 'kartari' })?.exampleSa).toBe('माता बालकेन आम्रं खादयति')
  })

  it('writes ॠ and ऌ with letters Tamil has', () => {
    expect(toScript('ॠऌकॄ', 'taml')).toMatch(/^[\u0b85-\u0bcd]+$/)
  })
})

describe('independent second-round readings', () => {
  it('inflects उत्तरम् + दा across the full paradigm and applies anusvara only before consonants', () => {
    for (const w of WHENS) for (const p of PERS) for (const n of NUMS) {
      const [noun, finite] = replyForm(p, n, w).split(' ')
      expect(noun).toBe(w === 'lan' ? 'उत्तरम्' : 'उत्तरं')
      expect(oracle.roots.da.kartari[w][p][n].P).toContain(finite)
      expect(finite).not.toMatch(/तात्$/)
    }
    expect(replyForm('m', 0, 'lot')).toBe('उत्तरं देहि')
    expect(replyForm('p', 0, 'lat')).toBe('उत्तरं ददाति')
  })

  it('keeps the impersonal verb singular and translates the instrumental doer personally', () => {
    const mode = { ...active, voice: 'bhave' } as const
    const expected = { en: 'I stand.', kn: 'ನಾನು ನಿಲ್ಲುತ್ತೇನೆ', te: 'నేను నిలబడతాను', ta: 'நான் நிற்கிறேன்' }
    for (const l of ['en', 'kn', 'te', 'ta'] as const) {
      const line = storyLine('stha', verb('stha'), 'u', 0, 'm', 'lat', l, mode)!
      expect(line.fullDeva).toBe('मया स्थीयते।')
      expect(line.en.split(' · ')[0]).toBe(expected[l])
      for (const k of ['stha', 'has', 'vad', 'upavish'] as const) for (const p of PERS)
        for (const n of NUMS) for (const g of GENS) for (const w of WHENS) {
          const impersonal = storyLine(k, verb(k), p, n, g, w, l, mode)!
          expect(impersonal.en.split(' · ')[0]).toBe(storyLine(k, verb(k), p, n, g, w, l, active)!.en)
          expect(oracle.roots[k].bhave[w].p[0]).toContain(impersonal.tokens.at(-1)!.deva.replace('।', ''))
        }
    }
  })

  it('keeps Kannada statements declarative in every construction', () => {
    expect(storyLine('khad', verb('khad'), 'm', 0, 'm', 'lat', 'kn')!.en).toBe('ನೀನು ಮಾವಿನ ಹಣ್ಣನ್ನು ತಿನ್ನುತ್ತೀಯೆ')
    for (const k of VERBS) for (const mode of CONVS) for (const w of WHENS) for (const p of PERS)
      expect(storyLine(k, verb(k), p, 0, 'f', w, 'kn', mode)?.en ?? '').not.toMatch(/ೀಯಾ(?: |$)/)
  })

  it('keeps optional futures in the oracle and selects conversational forms', () => {
    for (const [k, common, rare] of [['da','दास्यते','दायिष्यते'], ['drish','द्रक्ष्यते','दर्शिष्यते'], ['stha','स्थास्यते','स्थायिष्यते']] as const) {
      expect(oracle.roots[k].karmani.lrt.p[0]).toEqual(expect.arrayContaining([rare, common]))
      expect(say(k, { voice: k === 'stha' ? 'bhave' : 'karmani' }, 'p', 0, 'f', 'lrt')).toContain(common)
    }
  })

  it('distinguishes speech from the speaker and allows active हसित', () => {
    expect(say('vad', { krdanta: 'done' })).toBe('उदितम्')
    expect(say('vad', { krdanta: 'has-done' })).toBe('सा उदितवती।')
    expect(say('has', { krdanta: 'done' })).toBe('हसिता')
  })

  it('distinguishes a causer from an agent even when the Sanskrit is identical', () => {
    for (const family of ['mula', 'nic'] as const) {
      const o = storyLine('khad', verb('khad'), 'u', 0, 'm', 'lat', 'en', { family, voice: 'karmani' })!
      expect(o.fullDeva).toBe('मया आम्रं खाद्यते।')
      expect(o.en).toBe(family === 'mula' ? 'The mango is eaten by me.' : 'I make someone eat the mango.')
    }
    for (const [root, meaning] of [['drish','She shows him the mango.'], ['pracch','She makes someone ask him a question.']] as const) {
      const o = storyLine(root, verb(root), 'p', 0, 'f', 'lat', 'en', { family: 'nic', voice: 'kartari' })!
      expect(o.en).toBe(meaning)
      expect(o.tokens[1].grammar).toContain(root === 'drish' ? 'causee' : 'object')
      expect(o.fullDeva).toBe(root === 'drish' ? 'सा तम् आम्रं दर्शयति।' : 'सा तं प्रश्नं प्रच्छयति।')
    }
  })
})

describe('contextual readings', () => {
  it('keeps all nine active क्त agreements of हस् with a register note (3.4.72)', () => {
    const forms = { m: ['हसितः','हसितौ','हसिताः'], f: ['हसिता','हसिते','हसिताः'], n: ['हसितम्','हसिते','हसितानि'] }
    for (const gen of GENS) for (const n of NUMS) {
      const o = storyLine('has', verb('has'), 'p', n, gen, 'lat', 'en', { ...active, krdanta: 'done' })!
      expect(o.fullDeva).toBe(forms[gen][n])
      expect(o.reading?.text).toMatch(/Active past participle.*Uncommon/)
      expect(o.en).toContain(n ? 'have laughed' : 'has laughed')
    }
  })

  it('identifies the passive participant independently of whether the causer is expressed', () => {
    const cases = [
      ['drish', 'मया त्वम् आम्रं दर्श्यसे।', 'You are shown the mango by me.', 'सः आम्रं दर्श्यते।', 'He is shown the mango.'],
      ['pracch', 'मया त्वं प्रश्नं प्रच्छ्यसे।', 'I make someone ask you a question.', 'सः प्रश्नं प्रच्छ्यते।', 'He is asked a question at someone’s request.'],
    ] as const
    for (const [k, sa, en, hiddenSa, hiddenEn] of cases) {
      const mode = { family: 'nic', voice: 'karmani' } as const
      expect(storyLine(k, verb(k), 'u', 0, 'm', 'lat', 'en', mode)).toMatchObject({ fullDeva: sa, en })
      expect(storyLine(k, verb(k), 'u', 0, 'm', 'lat', 'en', { ...mode, lyutAgent: 'none' })).toMatchObject({ fullDeva: hiddenSa, en: hiddenEn })
    }
  })

  it('explains the shared passive in all languages and never adds that reading to the basic form', () => {
    for (const l of ['en','te','kn','ta'] as const) for (const w of WHENS) for (const p of PERS) for (const n of NUMS) {
      const mode = { voice: 'karmani' } as const
      const basic = storyLine('khad', verb('khad'), p, n, 'f', w, l, { ...mode, family: 'mula' })!
      const caused = storyLine('khad', verb('khad'), p, n, 'f', w, l, { ...mode, family: 'nic' })!
      expect(caused.fullDeva).toBe(basic.fullDeva)
      expect(caused.en.split(' · ')[0]).not.toBe(basic.en.split(' · ')[0])
      expect(caused.reading?.id).toBe('feeding')
      expect(caused.reading?.text).toBeTruthy()
      expect(basic.reading).toBeUndefined()
    }
  })
})

describe('looking and laughing with a shared subject', () => {
  it('keeps the original phrase and distinguishes simultaneous and completed actions', () => {
    expect(say('drish', { krdanta: 'having-done' })).toBe('तं दृष्ट्वा')
    expect(say('drish', { expr: 'while' }, 'u', 0, 'm')).toBe('अहं तां पश्यन् हसामि।')
    expect(say('has', { expr: 'while-seeing' }, 'u', 0, 'f')).toBe('अहं तां पश्यन्ती हसामि।')
    expect(say('has', { expr: 'after-seeing' }, 'u')).toBe('अहं तां दृष्ट्वा हसामि।')
    expect(say('drish', { expr: 'after-seeing' }, 'm', 1)).toBe('युवां तां दृष्ट्वा हसथः।')
    expect(say('has', { expr: 'after-seeing', voice: 'bhave' }, 'u')).toBe('मया तां दृष्ट्वा हस्यते।')
    expect(say('has', { expr: 'after-seeing', voice: 'karmani' })).toBeNull()
  })

  it('checks every participle and finite ending independently against Vidyut', () => {
    for (const per of PERS) for (const num of NUMS) for (const gen of GENS) {
      if (per !== 'p' && gen === 'n') continue
      const main = oracle.roots.has.kartari.lat[per][num].P
      const simultaneous = say('drish', { expr: 'while' }, per, num, gen)!
      expect(simultaneous).toBe(say('has', { expr: 'while-seeing' }, per, num, gen))
      expect(oracle.roots.drish.krt.shatr[gen][num]).toContain(simultaneous.split(' ')[2])
      expect(main).toContain(simultaneous.split(' ')[3].replace('।', ''))
      const after = say('has', { expr: 'after-seeing' }, per, num, gen)!
      expect(after).toBe(say('drish', { expr: 'after-seeing' }, per, num, gen))
      expect(after.split(' ')[2]).toBe('दृष्ट्वा')
      expect(main).toContain(after.split(' ')[3].replace('।', ''))
      expect(say('has', { expr: 'after-seeing', voice: 'bhave' }, per, num, gen)).toMatch(/दृष्ट्वा हस्यते।$/)
    }
  })

  it('renders the sequence and the same feminine object in each language', () => {
    const expected = {
      en: ['I laugh while looking at her.', 'I laugh after seeing her.'],
      kn: ['ನಾನು ಅವಳನ್ನು ನೋಡುತ್ತಾ ನಗುತ್ತೇನೆ', 'ನಾನು ಅವಳನ್ನು ನೋಡಿದ ನಂತರ ನಗುತ್ತೇನೆ'],
      te: ['నేను ఆమెను చూస్తూ నవ్వుతాను', 'నేను ఆమెను చూసిన తర్వాత నవ్వుతాను'],
      ta: ['நான் அவளைப் பார்த்துக்கொண்டே சிரிக்கிறேன்', 'நான் அவளைப் பார்த்த பிறகு சிரிக்கிறேன்'],
    }
    for (const l of ['en','kn','te','ta'] as const) for (const expr of ['while-seeing','after-seeing'] as const) {
      const line = storyLine('has', verb('has'), 'u', 0, 'f', 'lat', l, { ...active, expr })!
      expect(line.en.split(' · ')[0]).toBe(expected[l][expr === 'while-seeing' ? 0 : 1])
    }
  })

  it('drops scene-specific controls when switching roots', () => {
    for (const expr of ['while-seeing', 'after-seeing'] as const) {
      expect(sanitizeConv('khad', verb('khad'), { ...active, expr }).expr).toBeUndefined()
      expect(getControlCapabilities('has', { ...active, expr }, 'u')).toMatchObject({
        enablePerson: true, enableNumber: true, enableGender: expr === 'while-seeing', enableLakara: false,
      })
    }
  })
})
