/**
 * Exhaustive engine audit for the landing page.
 *
 *   npx tsx scripts/grammar-audit/audit.mts [--root <checkout>] [--out <file.json>]
 *
 * Expected values come from oracle.json (Vidyut, see oracle.py) and from the case/agreement rules written
 * below. The application's output is only ever the thing being judged. Three layers are judged apart:
 * morphology (is each word a real form of that root?), syntax (cases, agreement, roles, duplicates) and
 * semantics (does each translation say what the Sanskrit says, no more and no less?).
 */
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const arg = (k: string, d: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d }
const HERE = import.meta.dirname
const ROOT = path.resolve(arg('--root', path.join(HERE, '../..')))
const D = await import(path.join(ROOT, 'src/components/story/storyData.ts'))
const K = await import(path.join(ROOT, 'src/components/story/storyKrdanta.ts'))
const { toScript, iast, splitScript } = await import(path.join(ROOT, 'src/lib/grammar/index.ts'))
const O = JSON.parse(readFileSync(path.join(HERE, 'oracle.json'), 'utf8'))
const dhatus = new Map<string, any>(JSON.parse(readFileSync(path.join(ROOT, 'data/generated/dhatus.json'), 'utf8')).dhatus.map((d: any) => [d.slug, d]))

type Per = 'u' | 'm' | 'p'; type Num = 0 | 1 | 2; type Gen = 'm' | 'f' | 'n'; type When = 'lat' | 'lan' | 'lrt' | 'lot' | 'vidhi'
type Conv = { family: 'mula' | 'nic'; voice: 'kartari' | 'karmani' | 'bhave'; expr?: string; krdanta?: string; lyutAgent?: string }
type Defect = { code: string; layer: 'morphology' | 'syntax' | 'semantics' | 'script' | 'label' | 'state'; note: string }
export type Result = { reading?: string; context?: Record<string,string>; reason?: string; id: string; verb: string; construction: string; selection: string; count: number; sanskrit: string | null; iast: string | null; en: string | null; te?: string; kn?: string; ta?: string; kind?: string; status: 'PASS' | 'FAIL' | 'UNSUPPORTED' | 'UNVERIFIED'; defects: Defect[]; notes: string[] }

const PERS: Per[] = ['u', 'm', 'p'], NUMS: Num[] = [0, 1, 2], GENS: Gen[] = ['m', 'f', 'n'], WHENS: When[] = ['lat', 'lan', 'lrt', 'lot', 'vidhi']
const TRANS = new Set(['khad', 'pracch', 'da', 'grah', 'drish', 'kship']) // सकर्मक in these scenes
const uniq = <T,>(xs: T[]) => [...new Set(xs)]
const N = O.nominals
const cell = (w: string, g: Gen, v: string, n: Num): string[] => N[w][g][v][n]

/** मोऽनुस्वारः undone, danda dropped: spelling-only differences never fail a form. */
const plain = (w: string) => w.replace(/।/g, '').replace(/ं$/, 'म्').trim()
const pron = (per: Per, g: Gen, v: string, n: Num) => (per === 'p' ? cell('tad', g, v, n) : cell(per === 'u' ? 'asmad' : 'yushmad', g === 'n' ? 'm' : g, v, n))
/** लोट् तातङ् (7.1.35) belongs to blessing only, so it is a real form but not a "request" form. */
const isTatan = (f: string, all: string[]) => /तात्$/.test(f) && all.some((x) => !/तात्$/.test(x))
/** नाभ्यस्ताच्छतुः 7.1.78 and श्नाभ्यस्तयोरातः 6.4.112: no नुम् in ददती, गृह्णती. Vidyut 0.4 over-generates these. */
const noNum = (verb: string, f: string) => !((verb === 'da' && /^ददन्त/.test(f) && !/ददन्ति$/.test(f)) || (verb === 'grah' && /^गृह्णन्त्य|^गृह्णन्ती$/.test(f)))
const both = (c: { P: string[]; A: string[] }) => [...c.P, ...c.A]

/** Which selections an output may legitimately depend on (everything else is a disabled control). */
function relevant(verb: string, c: Conv): { per: boolean; num: boolean; gen: boolean; when: boolean } {
  const pat = verb === 'pat'
  if (c.krdanta) {
    const k = c.krdanta
    if (k === 'having-done' || k === 'to-do' || k === 'act-of-doing') return { per: false, gen: false, num: pat && k === 'act-of-doing', when: false }
    if (k === 'has-done') return { per: !pat, gen: !pat, num: true, when: false }
    if (k === 'being-done' || ['must-do', 'should-do', 'to-be-done'].includes(k)) return { per: false, gen: false, num: false, when: false }
    if (k === 'done' && verb === 'vad') return { per: false, gen: false, num: false, when: false }
    if (k === 'done') return { per: false, gen: !TRANS.has(verb) && !pat, num: !TRANS.has(verb), when: false }
    return { per: false, gen: !pat, num: true, when: false }
  }
  if (c.expr === 'after-seeing' || c.expr === 'while-seeing' || (verb === 'drish' && c.expr === 'while'))
    return { per: true, gen: true, num: true, when: false }
  if (c.expr === 'while') return { per: false, gen: !pat, num: true, when: false }
  if (c.voice !== 'kartari' && c.lyutAgent === 'none') return { per: false, gen: false, num: false, when: true }
  return { per: !pat, gen: !pat, num: true, when: true }
}

/** Is this construction grammatical for this root and scene at all? (independent of what the app offers) */
function applicable(verb: string, c: Conv): string | null {
  const t = TRANS.has(verb)
  if (c.krdanta) {
    if (c.krdanta === 'being-done' && !t) return 'कर्मणि शानच् needs an object; the root is अकर्मक here'
    if (c.krdanta === 'act-of-doing' && verb === 'pat' && c.lyutAgent && c.lyutAgent !== 'none') return 'the mango is already the कर्ता of पतनम्; a second agent is impossible'
    return null
  }
  if (c.expr) return verb === 'pat' && (c.expr === 'wants' || c.expr === 'can') ? 'a mango cannot want; no agent in this scene' : null
  if (c.family === 'nic') {
    if (verb === 'pat' && c.voice !== 'bhave') return 'आम्रं पातयति would make the mango the causer; the scene has no causer'
    if (c.voice === 'bhave') return 'The causative is transitive and excludes भावे.'
    if (!t && c.voice === 'karmani') return 'This scene lacks a causee for the causative passive.'
  }
  if (c.voice === 'karmani' && !t) return 'अकर्मक root: no कर्मणि'
  if (c.voice === 'bhave' && (t || verb === 'pat')) return t ? 'सकर्मक root: no भावे (3.4.69)' : 'not offered: the only participant is the falling mango'
  return null
}

const KRT_OF: Record<string, string[]> = {
  doing: ['shatr'], 'being-done': ['karmani_shanac(rule)'], done: ['kta'], 'has-done': ['ktavatu'], 'must-do': ['tavya'], 'should-do': ['aniya'],
  'to-be-done': ['yat', 'nyat', 'kyap'], 'going-to-do': ['fut_shatr(rule)'], doer: ['trc'], 'act-of-doing': ['lyut'],
}
const krtForms = (verb: string, k: string, g: Gen, n: Num) => KRT_OF[k].flatMap((x) => O.roots[verb].krt[x][g][n]).filter((f: string) => noNum(verb, f))
const anyKrt = (verb: string, k: string) => GENS.flatMap((g) => NUMS.flatMap((n) => KRT_OF[k].flatMap((x) => O.roots[verb].krt[x][g][n])))

type Exp = { kind: 'sentence' | 'phrase' | 'noun'; words: string[][]; agent?: { per: Per; g: Gen; n: Num }; mango?: Num; category: RegExp }

/** The role slots an utterance must fill, each with every acceptable form. Word order is free. */
function expected(verb: string, c: Conv, per: Per, n: Num, g: Gen, w: When): Exp {
  const pat = verb === 'pat', t = TRANS.has(verb), R = O.roots[verb]
  if (pat) { per = 'p'; g = 'n' }
  if (!relevant(verb, c).per && c.voice === 'kartari') per = 'p' // person control is off: a third person
  if (per !== 'p' && g === 'n') g = 'm'
  const person = verb === 'drish' || verb === 'pracch'
  // scene objects. For a personal object any other participant is fine; the translation is checked against the word used.
  const other = (v: string) => per === 'u' ? pron('m', 'm', v, 0) : per === 'm' ? pron('u', 'm', v, 0) : uniq([...pron('p', 'm', v, 0), ...pron('p', 'f', v, 0)])
  const thing = verb === 'kship' ? 'bija' : 'amra'
  const obj = (v: string) => (person ? other(v) : cell(thing, 'n', v, 0))
  const rec = verb === 'da' ? [other('dat')] : []
  const actorNom = pat ? cell('amra', 'n', 'nom', n) : pron(per, g, 'nom', n)
  const agent = { per, g, n }
  if (c.krdanta) {
    const k = c.krdanta
    per = k === 'has-done' ? per : 'p'
    const f = KRT_OF[k] ? krtForms(verb, k, g, n) : []
    const o3 = (v: string) => (person ? uniq([...pron('p', 'm', v, 0), ...pron('p', 'f', v, 0)]) : cell(thing, 'n', v, 0))
    const r3 = verb === 'da' ? [uniq([...pron('p', 'm', 'dat', 0), ...pron('p', 'f', 'dat', 0)])] : []
    switch (k) {
      case 'having-done': return { kind: 'phrase', words: [...r3, ...(t ? [o3('acc')] : []), R.ktva], category: R.prefix.length ? /ल्यप्/ : /क्त्वा/ }
      case 'to-do': return { kind: 'phrase', words: [...r3, ...(t ? [o3('acc')] : []), R.tumun], category: /तुमुन्/ }
      case 'act-of-doing': {
        const a = c.lyutAgent && c.lyutAgent !== 'none' ? ({ me: ['u', 'm', 0], you: ['m', 'm', 0], him: ['p', 'm', 0], her: ['p', 'f', 0], us: ['u', 'm', 2] } as Record<string, [Per, Gen, Num]>)[c.lyutAgent] : null
        // 2.3.65 कर्तृकर्मणोः कृति; with both expressed only the object is genitive (2.3.66), so the agent is instrumental
        const ag = a ? [pron(a[0], a[1], t ? 'ins' : 'gen', a[2])] : []
        return { kind: 'noun', words: [...ag, ...r3, ...(t ? [o3('gen')] : pat ? [cell('amra', 'n', 'gen', n)] : []), krtForms(verb, k, 'n', 0)], agent: a ? { per: a[0], g: a[1], n: a[2] } : undefined, category: /ल्युट्/ }
      }
      case 'doer': return { kind: 'noun', words: [...r3, ...(t ? [o3('gen')] : []), f], category: /तृच्/ }
      case 'being-done': case 'done':
        if (verb === 'vad' && k === 'done') return { kind: 'phrase', words: [krtForms('vad', 'done', 'n', 0)], category: /क्त$/ }
        if (t) return { kind: 'phrase', words: [...(k === 'x' ? r3 : []), person ? uniq([...krtForms(verb, k, 'm', 0), ...krtForms(verb, k, 'f', 0)]) : krtForms(verb, k, 'n', 0), o3('nom')], category: k === 'done' ? /क्त/ : /शानच्/ }
        return { kind: 'phrase', words: pat ? [f, actorNom] : [f], category: /क्त/ }
      case 'has-done': return { kind: 'sentence', words: [actorNom, ...rec, ...(t ? [obj('acc')] : []), f], agent, category: /क्तवतु/ }
      case 'must-do': case 'should-do': case 'to-be-done':
        return { kind: 'sentence', words: [...r3, ...(t ? [o3('nom')] : []), person ? uniq([...krtForms(verb, k, 'm', 0), ...krtForms(verb, k, 'f', 0)]) : krtForms(verb, k, 'n', 0)], category: /कृत्य/ }
      default: return { kind: 'phrase', words: [...(pat ? [actorNom] : []), ...r3, ...(t ? [o3('acc')] : []), f], category: /शतृ/ }
    }
  }
  if (c.expr === 'after-seeing' || c.expr === 'while-seeing' || (verb === 'drish' && c.expr === 'while')) {
    const after = c.expr === 'after-seeing', impersonal = c.voice === 'bhave'
    const object = pron('p', per === 'p' && g === 'f' ? 'm' : 'f', 'acc', 0)
    const modifier = after ? O.roots.drish.ktva : krtForms('drish', 'doing', g, n)
    const finite = impersonal ? O.roots.has.bhave.lat.p[0] : O.roots.has.kartari.lat[per][n].P
    return { kind: 'sentence', words: [pron(per, g, impersonal ? 'ins' : 'nom', n), object, modifier, finite], agent, category: impersonal ? /क्त्वा.*भावे/ : after ? /क्त्वा/ : /शतृ/ }
  }
  if (c.expr === 'while') {
    const o3 = person ? uniq([...pron('p', 'm', 'acc', 0), ...pron('p', 'f', 'acc', 0)]) : t ? cell(thing, 'n', 'acc', 0) : null
    const r3 = verb === 'da' ? [uniq([...pron('p', 'm', 'dat', 0), ...pron('p', 'f', 'dat', 0)])] : []
    // simultaneity needs a second action (3.2.126): participle + a finite main verb of the same subject
    const main = [...(['has', 'vad'] as const).flatMap((r) => (r === verb ? [] : O.roots[r].kartari.lat.p[n].P)), ...O.roots.drish.karmani.lat.p[n]]
    return { kind: 'sentence', words: [pat ? actorNom : pron('p', g, 'nom', n), ...r3, ...(o3 ? [o3] : []), krtForms(verb, 'doing', g, n), main], agent: { per: 'p', g, n }, category: /शतृ/ }
  }
  const act = (x: any) => both(x)
  if (c.expr === 'wants' || c.expr === 'can') {
    const aux = act(O.aux[c.expr === 'wants' ? 'ish' : 'shak'][w][per][n])
    return { kind: 'sentence', words: [actorNom, ...rec, ...(t ? [obj('acc')] : []), R.tumun, aux.filter((f: string) => !isTatan(f, aux))], agent, category: /तुमुन्/ }
  }
  const complement = c.family !== 'nic' ? [] : verb === 'drish' ? [cell('amra', 'n', 'acc', 0)] : verb === 'pracch' ? [cell('prashna', 'm', 'acc', 0)] : []
  const fam = c.family === 'nic' ? R.nic : R
  if (c.voice === 'kartari') {
    const all = act(fam.kartari[w][per][n])
    return { kind: 'sentence', words: [actorNom, ...rec, ...(t ? [obj('acc')] : []), ...complement, ...(c.expr === 'repeatedly' ? [['पुनः पुनः']] : []), all.filter((f: string) => w !== 'lot' || !isTatan(f, all))], agent, category: /तिङन्त/ }
  }
  // कर्मणि / भावे: agent तृतीया, verb agrees with the object (or is प्रथम एक)
  const op: Per = person ? (per === 'u' ? 'm' : per === 'm' ? 'u' : 'p') : 'p'
  const none = c.lyutAgent === 'none'
  const forms: string[] = (c.voice === 'bhave' ? R.bhave : fam.karmani)[w][none && person ? 'p' : op][0]
  const o = person ? (none ? uniq([...pron('p', 'm', 'nom', 0), ...pron('p', 'f', 'nom', 0)]) : other('nom')) : cell(thing, 'n', 'nom', 0)
  return { kind: 'sentence', words: [...(none ? [] : [pron(per, g, 'ins', n)]), ...(verb === 'da' ? [none ? uniq([...pron('p', 'm', 'dat', 0), ...pron('p', 'f', 'dat', 0)]) : other('dat')] : []), ...(t ? [o] : []), ...complement, forms.filter((f) => !isTatan(f, forms))], agent: none ? undefined : agent, category: c.voice === 'bhave' ? /भावे/ : /कर्मणि/ }
}

/** Every slot filled exactly once by an acceptable word, in any order. */
function match(words: string[], slots: string[][]): { ok: boolean; missing: number[]; extra: string[] } {
  const left = words.slice(), missing: number[] = []
  slots.map((s, i) => ({ s, i })).sort((a, b) => a.s.length - b.s.length).forEach(({ s, i }) => {
    const j = left.findIndex((w) => s.includes(w)); if (j < 0) missing.push(i); else left.splice(j, 1)
  })
  return { ok: !missing.length && !left.length, missing, extra: left }
}

// ---------- semantics: what each Sanskrit word obliges the English to say ----------
const EN_OBJ: [string[], RegExp, string][] = [
  [[...pron('m', 'm', 'acc', 0), ...pron('m', 'm', 'dat', 0)], /\byou\b/i, 'you'], [[...pron('u', 'm', 'acc', 0), ...pron('u', 'm', 'dat', 0)], /\bme\b/i, 'me'],
  [['तम्', 'तस्मै', 'तस्य'], /\bhim\b/i, 'him'], [['ताम्', 'तस्यै', 'तस्याः'], /\bher\b/i, 'her'],
]
function enChecks(verb: string, c: Conv, words: string[], e: Exp, en: string, w: When, n: Num): Defect[] {
  const d: Defect[] = [], bad = (code: string, note: string) => d.push({ code, layer: 'semantics', note })
  const s = en.toLowerCase()
  if (words.some((x) => /^आम्र/.test(x)) && !/mango/.test(s)) bad('EN_OBJECT_MISSING', 'Sanskrit names the mango; English does not')
  if (words.some((x) => /^बीज/.test(x)) && !/seed/.test(s)) bad('EN_OBJECT_MISSING', 'Sanskrit names the seed; English does not')
  if (!words.some((x) => /^आम्र/.test(x)) && /mango/.test(s)) bad('EN_EXTRA', 'English names a mango the Sanskrit does not')
  // personal objects / recipients: oblique pronouns other than the agent
  const obl = words.filter((x) => EN_OBJ.some(([f]) => f.includes(x)))
  const intransLyut = c.krdanta === 'act-of-doing' && !TRANS.has(verb)
  if (!intransLyut) for (const x of obl) { const [, re, name] = EN_OBJ.find(([f]) => f.includes(x))!; if (!re.test(en)) bad('EN_OBJECT_MISMATCH', `${x} means “${name}”, English says otherwise`) }
  if (!obl.length && c.krdanta && c.krdanta !== 'has-done' && !e.agent && /\b(to|at) (you|me|him|her)\b/.test(s)) bad('EN_EXTRA', 'English names a person the Sanskrit does not')
  // nominative personal patient (कर्मणि, कृत्य, क्त)
  const passive = c.voice === 'karmani' || ['being-done', 'done', 'must-do', 'should-do', 'to-be-done'].includes(c.krdanta || '')
  if (passive && (verb === 'drish' || verb === 'pracch')) {
    const p = words.includes('सः') ? /^(he|let him)\b/ : words.includes('सा') ? /^(she|let her)\b/ : words.includes('त्वम्') ? /^(you|let you|may you)\b/ : words.includes('अहम्') ? /^(i|let me)\b/ : null
    if (verb === 'pracch' && c.family === 'nic' && e.agent) {
      const recipient = words.includes('सः') ? 'him' : words.includes('सा') ? 'her' : words.includes('त्वम्') ? 'you' : words.includes('अहम्') ? 'me' : null
      if (!recipient || !s.endsWith('ask ' + recipient + ' a question.')) bad('EN_PATIENT', 'wrong person questioned')
    } else if (!p) bad('EN_PATIENT', 'no nominative patient to translate'); else if (!p.test(s)) bad('EN_PATIENT', `patient is ${words.find((x) => ['सः', 'सा', 'त्वम्', 'अहम्'].includes(x))}, English says “${en.split(' ')[0]}”`)
  }
  // agent
  if (e.agent && verb !== 'pat') {
    const { per, g, n: an } = e.agent
    const activeCauser = c.family === 'nic' && verb !== 'drish' && c.lyutAgent !== 'none'
    const by = (passive && !activeCauser) || c.krdanta === 'act-of-doing'
    if (by && !(c.krdanta && c.krdanta !== 'act-of-doing')) {
      const o = per === 'u' ? (an ? /\b(us|our)\b/ : /\b(me|my)\b/) : per === 'm' ? /\b(you|your)\b/ : an ? /\bthem\b|their/ : g === 'f' ? /\bher\b/ : g === 'n' ? /\b(it|its)\b/ : /\b(him|his)\b/
      if (!o.test(s)) bad('EN_AGENT', 'agent missing or wrong')
      if (an === 1 && !/two|both/.test(s)) bad('EN_NUMBER', 'dual agent translated as plural or singular')
    } else {
      const subj = per === 'u' ? (an ? /\b(we|us)\b/ : /\b(i|me)\b/) : per === 'm' ? /\byou\b|please/ : an ? /\b(they|them)\b/ : g === 'f' ? /\b(she|her)\b/ : g === 'n' ? /\bit\b/ : /\b(he|him)\b/
      if (!subj.test(s)) bad('EN_AGENT', 'subject missing or wrong')
      if (an === 1 && !/two|both/.test(s)) bad('EN_NUMBER', 'dual subject translated as plural or singular')
    }
  }
  if (e.agent === undefined && c.voice !== 'kartari' && /\bby\b/.test(s)) bad('EN_EXTRA', 'English adds an agent')
  if (c.lyutAgent === 'none' && /\bby\b/.test(s)) bad('EN_EXTRA', 'English adds an agent')
  // number of a non-finite noun or participle
  if (c.krdanta && ['doing', 'going-to-do', 'doer', 'done'].includes(c.krdanta) && relevant(verb, c).num && n > 0 && !/two|dual|plural|many|mangoes|ers\b/.test(s)) bad('EN_NUMBER', 'number shown in Sanskrit is lost in English')
  if (verb === 'pat' && relevant(verb, c).num && n > 0 && !/mangoes/.test(s)) bad('EN_NUMBER', 'number of mangoes lost in English')
  // tense / mood, for constructions with a finite verb
  if (c.expr === 'after-seeing' || c.expr === 'while-seeing' || (c.expr === 'while' && verb === 'drish')) {
    const action = c.expr === 'after-seeing' ? 'after seeing' : 'while looking at'
    const ending = e.agent?.per === 'p' && n === 0 ? 'laughs' : 'laugh'
    if (!s.endsWith(' ' + ending + ' ' + action + (words.includes('ताम्') ? ' her.' : ' him.'))) bad('EN_SCENE', 'wrong action, target, sequence or agreement')
  } else if (!c.krdanta && c.expr !== 'while') {
    const past = /\b(ate|fell|stood|asked|sat|laughed|gave|caught|talked|looked|threw|showed|was|were|made|wanted|could)\b/, fut = /\bwill\b/, should = /\bshould\b/, req = /\b(let|please|may)\b/
    const ok = w === 'lan' ? past.test(s) : w === 'lrt' ? fut.test(s) : w === 'vidhi' ? should.test(s) : w === 'lot' ? req.test(s) : !fut.test(s) && !should.test(s) && !req.test(s)
    if (!ok) bad('EN_TENSE', `${w} not expressed`)
  }
  if (c.family === 'nic') {
    const requested = verb === 'pracch' && c.lyutAgent === 'none' && s.endsWith('asked a question at someone’s request.')
    if (!requested && !/\b(make|makes|made|making|show|shows|showed|shown|cause|causes|caused|have|get)\b/.test(s)) bad('EN_CAUSATIVE', 'causation lost')
    if (verb === 'pracch') {
      if (!requested && !/\b(make|makes|made) someone ask (him|her|me|you) a question\.$/.test(s)) bad('EN_CAUSATIVE','wrong questioner or respondent')
    } else if (verb === 'drish') {
      const roles = c.voice === 'kartari' ? /\b(show|shows|showed) (you|me|him|her) the mango\.$/ : /\bshown the mango( by .+)?\.$/
      if (!roles.test(s)) bad('EN_CAUSATIVE', 'wrong personal causee or action')
    } else {
      if (c.lyutAgent !== 'none' && !/\bsomeone\b/.test(s)) bad('EN_CAUSATIVE', 'implicit causee missing')
      if (/made (?:by .+ )?to (eat|give|catch|throw)\b/.test(s)) bad('EN_CAUSATIVE', 'says the object itself does the action')
    }
  }
  if (c.voice === 'bhave' && /\bby\b/.test(s)) bad('EN_IMPERSONAL', 'literal dummy passive')
  if (c.expr === 'repeatedly' && !/again and again/.test(s)) bad('EN_MODIFIER', 'पुनः पुनः lost')
  if (c.expr === 'while' && !/while/.test(s)) bad('EN_MODIFIER', 'simultaneity lost')
  // broken English
  if (/\blet (he|she|they|we|i)\b|\b(he|she|they|we|i|you|you two|you all|it|they two|we two|mango|seed) let (be|want|make)\b|make (eat|look|give|ask|catch|throw|stand|sit|laugh|talk|fall)\b|seen at|that has been .*him|\b(him|her|you) (being|that has)\b|to (him|her|you) (must|should|is|being|that)\b|\b(it|they) must be (sat|stood|laughed)\b/.test(s)) bad('EN_UNGRAMMATICAL', 'not English')
  return d
}

// ---------- Telugu / Kannada / Tamil: structural checks only; wording needs a native reader ----------
const FINITE: Record<string, RegExp> = { te: /(ను|ం|వు|రు|డు|ుంది|ంది)$/, kn: /(ೇನೆ|ೇವೆ|ೀಯಾ|ೀಯೆ|ೀರಿ|ಾನೆ|ಾಳೆ|ಾರೆ|ತ್ತದೆ)$/, ta: /(கிற(ேன்|ோம்|ாய்|ீர்கள்|ான்|ாள்|ார்கள்)|கிறது)$/ }
/** ends in a pronoun: a participle qualifying a person (తింటున్న అతను), not a finite verb */
const HEAD = /(^| )(అతను|ఆమె|అది|అవి|అవి రెండూ|వారు|వారిద్దరు|నువ్వు|నేను|ఇద్దరు)$|(వాడు|వారు|వి|ది|పండు|విత్తనం|డం)$/
const strip = (g: string) => g.split(' · ')[0].trim()
function indicChecks(verb: string, c: Conv, out: Record<string, string>, words: string[], w: When): Defect[] {
  const d: Defect[] = []
  for (const l of ['te', 'kn', 'ta'] as const) {
    const s = strip(out[l]), bad = (code: string, note: string) => d.push({ code, layer: 'semantics', note: `${l}: ${note}` })
    if (/undefined|null|[\u0900-\u0963\u0966-\u097F]/.test(out[l])) bad('LOC_SCRIPT', 'Devanagari or a placeholder inside the translation')
    if (c.krdanta && c.krdanta !== 'has-done' && !['must-do', 'should-do', 'to-be-done'].includes(c.krdanta) && FINITE[l].test(s) && !HEAD.test(s)) bad('LOC_NOT_PHRASE', 'participle/noun translated as a finite present sentence')
    if (c.lyutAgent === 'none' && c.voice !== 'kartari' && /చేత|ನಿಂದ|ಮಿಂದ|ಳಿಂದ|ರಿಂದ|ால் /.test(s)) bad('LOC_EXTRA_AGENT', 'names an agent the Sanskrit omits')
    if (!words.some((x) => ['तम्', 'ताम्', 'तस्मै', 'तस्यै', 'तस्य', 'तस्याः', 'सः', 'सा'].includes(x)) && c.krdanta && !['has-done'].includes(c.krdanta) && (!c.lyutAgent || c.lyutAgent === 'none') && /^(ఆమె|అతను|నేను|నువ్వు|ಅವಳು|ಅವನು|ನಾನು|ನೀನು|அவள்|அவன்|நான்|நீ) /.test(s)) bad('LOC_EXTRA', 'adds a subject the Sanskrit does not have')
    if (l === 'te' && /(తిన్నాది|నిలబడ్డాది|అడిగాది|న్నాది|వ్వాది|చ్చాది|డాది|శాది|రాది)/.test(s)) bad('LOC_FORM', 'non-word Telugu past (-ాది)')
    if (w === 'lot' && !c.krdanta && (c.voice !== 'karmani' || (c.family === 'nic' && c.lyutAgent !== 'none' )) && (l === 'te' ? /^నేను .*(దాం)$/ : l === 'kn' ? /^ನಾನು .*ೋಣ$/ : /^நான் .*ோம்$/).test(s)) bad('LOC_PERSON', '“I” with a “let us” verb')
    if (w === 'lot' && !c.krdanta && (c.voice !== 'karmani' || (c.family === 'nic' && c.lyutAgent !== 'none' )) && (l === 'te' ? /^నువ్వు .*ండి$/ : l === 'kn' ? /^ನೀನು .*(ನ್ನಿ|ಲ್ಲಿ|ಳಿ|ರಿ|ಗಿ|ಡಿ|ಸಿ)$/ : /^நீ .*ுங்கள்$/).test(s) && !(l === 'kn' && /ಹಿಡಿ$/.test(s))) bad('LOC_PERSON', 'familiar “you” with a polite plural verb')
    if (l === 'te' && c.expr === 'can' && /గలా/.test(s)) bad('LOC_FORM', 'గలాను for గలను')
    if (l === 'kn' && /ೀಯಾ[.!?]?$/.test(s)) bad('KN_DECLARATIVE', 'interrogative ending')
    if (l === 'kn' && c.expr === 'can' && /ಲು ಬಲ್ಲ[ೇಾೀ]/.test(s)) bad('LOC_FORM', 'ಬಲ್ಲೇನೆ is not a Kannada form')
    if (l === 'ta' && c.expr === 'can' && /முடி/.test(s) && !/ால் /.test(s)) bad('LOC_FORM', 'முடியும் needs the agent in -ால்')
  }
  return d
}

const UNASSIGNED = /[\u0B8B\u0B8C\u0B8D\u0B91\u0B96-\u0B98\u0B9B\u0B9D\u0BA0-\u0BA2\u0BA5-\u0BA7\u0BAB-\u0BAD\u0BBA-\u0BBD\u0BC3-\u0BC5\u0BC9\u0BCE\u0BCF\u0BD1-\u0BD6\u0BD8-\u0BE5]/
function scriptChecks(out: any): Defect[] {
  const d: Defect[] = [], bad = (code: string, note: string) => d.push({ code, layer: 'script', note })
  if (out.tokens.map((t: any) => t.deva).join(' ') !== out.fullDeva) bad('TOKENS', 'tokens and sentence differ')
  for (const sc of ['telu', 'knda', 'taml']) {
    const s = toScript(out.fullDeva, sc)
    if (/[\u0900-\u0963\u0966-\u097F]/.test(s)) bad('SCRIPT_LEAK', `${sc}: Devanagari left over`)
    if (sc === 'taml' && UNASSIGNED.test(s)) bad('SCRIPT_UNASSIGNED', 'taml: unassigned code point (shows as a box)')
  }
  if (/[\u0900-\u097F]/.test(iast(out.fullDeva))) bad('SCRIPT_LEAK', 'iast: Devanagari left over')
  for (const t of out.tokens) if (t.stemDeva !== undefined) {
    if (t.stemDeva + t.endDeva !== t.deva) bad('HIGHLIGHT', `highlight spells ${t.stemDeva + t.endDeva}, sentence says ${t.deva}`)
    if (/^[\u093C\u093E-\u094D\u0900-\u0903]/.test(t.endDeva)) bad('HIGHLIGHT', 'highlight starts with a combining mark')
    for (const sc of ['deva', 'telu', 'knda', 'taml']) { const [a, b] = splitScript(t.stemDeva, t.endDeva, sc); if (a + b !== toScript(t.stemDeva + t.endDeva, sc)) bad('HIGHLIGHT', `${sc}: split changes the word`) }
  }
  return d
}

const EXPERT: [(v: string, c: Conv, words: string[]) => boolean, string][] = [
  [(v, c, w) => c.family === 'nic' && ((v === 'pracch' && !w.includes('प्रश्नम्')) || (v === 'drish' && !w.includes('आम्रम्'))), 'causative with a personal object: दृश्/प्रच्छ् take two objects, so तं दर्शयति can also mean “shows (it) to him”. Forms are correct; which reading a learner takes needs a scholar.'],
  [(_v, c, w) => c.family === 'mula' && w.some((x) => /^(दायिष्|दर्शिष्|ग्राहिष्|स्थायिष्)/.test(x)), 'optional चिण्वद् future passive (6.4.62). Correct, but rarer than दास्यते / द्रक्ष्यते.'],
  // 3.4.72 licenses active क्त of an intransitive. The exact agreement,
  // actor translation and register cue are mandatory checks below.
]

const results = new Map<string, Result>()
let evaluated = 0
const consistent = new Map<string, Set<string>>()
function push(r: Omit<Result, 'count' | 'id'>) {
  if (r.status === 'UNSUPPORTED') {
    const passive = r.construction.startsWith('mula·कर्मणि') || r.construction === 'कृत्·being-done'
    const impersonal = r.construction === 'nic·भावे' || (r.construction === 'mula·भावे' && TRANS.has(r.verb))
    if (impersonal || (passive && !TRANS.has(r.verb))) r.reason = 'grammatical-impossibility'
    else if (r.verb === 'pat' || r.verb.startsWith('pair:') ||
      (r.construction.startsWith('nic·कर्मणि') && !TRANS.has(r.verb))) r.reason = 'scene-incompatibility'
    else r.reason = 'missing-implementation'
  }
  if (r.kn && /ೀಯಾ(?:[.!? ]|$)/.test(r.kn) && !r.defects.some(d => d.code === 'KN_DECLARATIVE')) {
    r.defects.push({ code: 'KN_DECLARATIVE', layer: 'semantics', note: 'Interrogative ending in a statement' })
    r.status = 'FAIL'
  }
  if (r.verb === 'has' && r.construction === 'कृत्·done') r.reason = 'uncommon-conversational-usage'
  const id = [r.verb, r.construction, r.selection, r.sanskrit, r.en, r.kn, r.te, r.ta].join('|')
  const old = results.get(id); if (old) { old.count++; return }
  results.set(id, { id, count: 1, ...r })
}

const MULA = { family: 'mula', voice: 'kartari' } as const
const AGENTS = ['none', 'me', 'you', 'him', 'her', 'us']
const MODES: { name: string; c: Conv }[] = [
  ...(['mula', 'nic'] as const).flatMap((f) => [
    { name: `${f}·कर्तरि`, c: { family: f, voice: 'kartari' } as Conv },
    { name: `${f}·कर्मणि`, c: { family: f, voice: 'karmani' } as Conv }, { name: `${f}·कर्मणि, no agent`, c: { family: f, voice: 'karmani', lyutAgent: 'none' } as Conv },
    { name: `${f}·भावे`, c: { family: f, voice: 'bhave' } as Conv },
  ]),
  ...['wants', 'can', 'repeatedly', 'while'].map((e) => ({ name: `expr·${e}`, c: { ...MULA, expr: e } as Conv })),
  ...K.KRDANTA_LIST.filter((k: any) => k.id !== 'act-of-doing').map((k: any) => ({ name: `कृत्·${k.id}`, c: { ...MULA, krdanta: k.id } as Conv })),
  ...AGENTS.map((a) => ({ name: `कृत्·act-of-doing${a === 'none' ? '' : `·${a}`}`, c: { ...MULA, krdanta: 'act-of-doing', lyutAgent: a } as Conv })),
]
const LANGS = ['en', 'te', 'kn', 'ta']
for (const verb of Object.keys(D.STORY_SLUGS)) {
  const dh = dhatus.get(D.STORY_SLUGS[verb])
  const contextual: typeof MODES = []
  if (verb === 'drish' || verb === 'has') contextual.push({ name: 'expr·after-seeing', c: { ...MULA, expr: 'after-seeing' } })
  if (verb === 'has') contextual.push(
    { name: 'expr·while-seeing', c: { ...MULA, expr: 'while-seeing' } },
    { name: 'expr·after-seeing·भावे', c: { family: 'mula', voice: 'bhave', expr: 'after-seeing' } },
  )
  for (const { name, c } of [...MODES, ...contextual]) {
    const na = applicable(verb, c), rel = relevant(verb, c)
    for (const per of PERS) for (const n of NUMS) for (const g of GENS) for (const w of WHENS) {
      evaluated++
      const sel = [rel.per ? per : '·', rel.num ? n : '·', rel.gen ? (rel.per && per !== 'p' && (g === 'n' || (c.krdanta !== 'has-done' && c.expr !== 'while-seeing' && c.expr !== 'while')) ? 'm' : g) : '·', rel.when ? w : '·'].join(' ')
      const outs = LANGS.map((l) => D.storyLine(verb, dh, per, n, g, w, l, c))
      const o = outs[0]
      const agentIgnored = !!na && c.krdanta === 'act-of-doing' && o && o.tokens.length === 2 // picker is off: the plain phrase
      if (!o && (c.expr === 'after-seeing' || c.expr === 'while-seeing' || (verb === 'drish' && c.expr === 'while'))) throw new Error('Missing contextual sentence ' + verb + name + sel)
      if (!o || agentIgnored) {
        const why = na || (dh.derived ? 'the app does not offer this for the root (grammatical forms exist)' : 'no derived data for this root in the app (ग्रह् has गृह्यते, ग्राहयति)')
        push({ verb, construction: name, selection: '· · · ·', sanskrit: null, iast: null, en: null, status: 'UNSUPPORTED', defects: [], notes: [why] }); continue
      }
      const words: string[] = o.tokens.map((t: any) => plain(t.deva))
      const defects: Defect[] = [], notes: string[] = []
      if (c.family === 'mula' && c.voice !== 'kartari' && w === 'lrt' && words.some(x => /^(दायिष्|दर्शिष्|ग्राहिष्|स्थायिष्)/.test(x)))
        defects.push({ code: 'REGISTER', layer: 'label', note: 'Valid optional future selected over everyday alternative' })
      if (na) defects.push({ code: 'INVALID_COMBINATION', layer: 'syntax', note: na })
      const e = expected(verb, c, per, n, g, w)
      if (!na) {
        const m = match(words, e.words)
        if (!m.ok) {
          const form = plain(o.tokens.find((t: any) => t.role === 'predicate').deva)
          const pool = c.expr === 'while' ? anyKrt(verb, 'doing') : c.krdanta && KRT_OF[c.krdanta] ? anyKrt(verb, c.krdanta) : e.words[e.words.length - 1]
          if (w === 'lot' && /तात्$/.test(form) && !c.krdanta) defects.push({ code: 'TATAN', layer: 'morphology', note: `${form} is the तातङ् form, allowed only in blessing (7.1.35); a request takes ${e.words[e.words.length - 1].join(' / ')}` })
          else if (m.extra.includes(form) && !pool.includes(form)) defects.push({ code: 'WRONG_FORM', layer: 'morphology', note: `${form}: expected ${uniq(pool).slice(0, 6).join(' / ')}` })
          const other = m.extra.filter((x) => x !== form)
          if (other.length || (m.extra.includes(form) && pool.includes(form)) || m.missing.length > m.extra.length || (!defects.length)) defects.push({ code: c.expr === 'while' ? 'WHILE_SAME_AS_DOING' : 'SYNTAX', layer: 'syntax', note: `needs ${m.missing.map((i) => e.words[i].slice(0, 4).join('/')).join(' + ') || 'nothing more'}; has extra ${m.extra.join(' ') || 'nothing'}` })
        }
        if (o.kind !== e.kind) defects.push({ code: 'KIND', layer: 'label', note: `labelled ${o.kind}, is a ${e.kind}` })
        if (!e.category.test(o.category)) defects.push({ code: 'CATEGORY', layer: 'label', note: `label ${o.category}` })
        if (/शतृ \/ शानच्/.test(o.category)) defects.push({ code: 'CATEGORY', layer: 'label', note: 'label says शतृ / शानच्, the word is शतृ' })
        if (c.krdanta === 'to-be-done') { const k = ['yat', 'nyat', 'kyap'].find((x) => GENS.some((g2) => O.roots[verb].krt[x][g2][0].some((f: string) => words.includes(f)))); const nm = { yat: /(^|\s)यत्$/, nyat: /ण्यत्$/, kyap: /क्यप्$/ }[k as 'yat']; if (nm && !nm.test(o.category)) defects.push({ code: 'CATEGORY', layer: 'label', note: `suffix here is ${{ yat: 'यत्', nyat: 'ण्यत्', kyap: 'क्यप्' }[k as 'yat']}, label says ${o.category}` }) }
        for (const t of o.tokens) if (/द्वितीया/.test(t.grammar) && verb === 'pat') defects.push({ code: 'ROLE', layer: 'label', note: `${t.deva} is explained as an object of an अकर्मक verb` })
        defects.push(...enChecks(verb, c, words, e, o.en, w, n))
      }
      for (let i = 1; i < words.length; i++) if (words[i] === words[i - 1]) defects.push({ code: 'DUPLICATE', layer: 'syntax', note: `${words[i]} twice` })
      const loc = { te: outs[1].en, kn: outs[2].en, ta: outs[3].en }
      if (c.expr === 'after-seeing' || c.expr === 'while-seeing' || (verb === 'drish' && c.expr === 'while')) {
        const expected = c.expr === 'after-seeing' ? ['చూసిన తర్వాత','ನೋಡಿದ ನಂತರ','பார்த்த பிறகு'] : ['చూస్తూ','ನೋಡುತ್ತಾ','பார்த்துக்கொண்டே']
        const target = words.includes('ताम्') ? ['ఆమెను','ಅವಳನ್ನು','அவளை'] : ['అతన్ని','ಅವನನ್ನು','அவனை']
        for (const [i,l] of (['te','kn','ta'] as const).entries()) {
          if (!loc[l].includes(expected[i]) || !loc[l].includes(target[i])) defects.push({ code:'LOC_SCENE', layer:'semantics', note:l + ' wrong sequence or object' })
        }
      }
      if (!na) defects.push(...indicChecks(verb, c, loc, words, w))
      if (outs.some((x) => x.fullDeva !== o.fullDeva)) defects.push({ code: 'LANG_CHANGES_SANSKRIT', layer: 'state', note: 'the Sanskrit depends on the UI language' })
      defects.push(...scriptChecks(o))
      // the same enabled selection must always give the same output, whatever the disabled controls hold
      const key = [verb, name, sel].join('|'), seen = consistent.get(key) || new Set(); seen.add(JSON.stringify([o.fullDeva, o.en, loc])); consistent.set(key, seen)
      const reading = c.family === 'nic' && verb === 'drish' ? 'seer'
        : c.family === 'nic' && verb === 'pracch' ? 'respondent'
        : c.family === 'nic' && verb === 'khad' && c.voice === 'karmani' ? 'feeding'
        : verb === 'has' && c.krdanta === 'done' ? 'laughed' : undefined
      const context = reading ? Object.fromEntries(LANGS.map((l,i) => [l,outs[i].reading?.text])) : undefined
      if (reading) {
        if (reading === 'laughed') {
          const actor = ['One who has', 'Two who have', 'Many who have'][n]
          const gender = { m: 'masculine', f: 'feminine', n: 'neuter' }[g]
          if (words.length !== 1 || !O.roots.has.krt.kta[g][n].includes(words[0]) || o.en !== `${actor} laughed (${gender})`)
            defects.push({ code: 'ACTIVE_KTA', layer: 'semantics', note: 'Check active हस् gender, number and actor' })
        }
        const required = {
          seer: [/show.*the mango/, /మామిడి.*చూప/, /ಮಾವಿನ.*ತೋರಿಸ/, /மாம்பழ.*காட்ட/],
          respondent: [/a question/, /ప్రశ్న/, /ಪ್ರಶ್ನೆ/, /கேள்வி/],
          feeding: [/make|made|caused/, /తిన.*చే[యసశద]/, /ತಿನ್ನ.*ಮಾಡ/, /சாப்பிட.*வை/],
          laughed: [/who (has|have) laughed/, /నవ్వ/, /ನಕ್ಕ/, /சிரித்த/],
        }[reading]
        const cues = { seer: /sees the mango/, respondent: /receives the question/, feeding: /basic passive has the same form/, laughed: /Active past participle.*Uncommon/ }
        if (!cues[reading].test(context?.en ?? '')) defects.push({ code: 'CONTEXT', layer: 'label', note: 'Missing disambiguation' })
        for (const [i,l] of LANGS.entries()) {
          const script = [/^[A-Za-z]/, /[ఀ-౿]/, /[ಀ-೿]/, /[஀-௿]/][i]
          if (!script.test(context?.[l] ?? '')) defects.push({ code: 'CONTEXT_SCRIPT', layer: 'script', note: l })
          if (outs[i].reading?.id !== reading || !context?.[l] || !required[i].test(strip(outs[i].en))) defects.push({ code: 'READING', layer: 'semantics', note: l + ' missing ' + reading })
        }
        if (reading === 'seer' && !o.tokens.some((t:any) => t.grammar.includes('causee'))) defects.push({ code: 'ROLE', layer: 'syntax', note: 'Missing seer' })
        if (reading === 'respondent' && (o.tokens.some((t:any) => t.grammar.includes('causee')) ||
          !o.tokens.some((t:any) => t.role === 'object' && t.grammar.includes('object')))) defects.push({ code: 'ROLE', layer: 'syntax', note: 'Respondent labelled as asker' })
      }
      for (const [t, note] of EXPERT) if (t(verb, c, words)) notes.push(note)
      push({ verb, construction: name, selection: sel, reading, context, sanskrit: o.fullDeva, iast: iast(o.fullDeva), en: o.en, ...loc, kind: o.kind, status: defects.length ? 'FAIL' : notes.length ? 'UNVERIFIED' : 'PASS', defects, notes })
    }
  }
}
for (const r of results.values()) { const s = consistent.get([r.verb, r.construction, r.selection].join('|')); if (r.sanskrit && s && s.size > 1) { r.defects.push({ code: 'HIDDEN_STATE', layer: 'state', note: `disabled controls change the output (${s.size} variants)` }); r.status = 'FAIL' } }

// ---------- adjectives, compliment and companion lines ----------
const ADJ: Record<string, string> = { happy: 'prasanna', calm: 'shanta', joyful: 'mudita', ripe: 'pakva', sweet: 'madhura', full: 'trpta' }
for (const [k, stem] of Object.entries(ADJ)) for (const per of PERS) for (const n of NUMS) for (const g of GENS) for (const w of WHENS) {
  evaluated++
  const mango = k === 'ripe' || k === 'sweet', g2: Gen = mango ? 'n' : per !== 'p' && g === 'n' ? 'm' : g, per2: Per = mango ? 'p' : per
  const outs = LANGS.map((l) => D.adjectiveLine(k, per, n, g, w, l)), o = outs[0], words: string[] = o.tokens.map((t: any) => plain(t.deva)), defects: Defect[] = []
  const cop: string[] = w === 'lat' ? [] : uniq([...both(O.aux.as[w][per2][n]), ...both(O.aux.bhu[w][per2][n])])
  const slots = [mango ? cell('amra', 'n', 'nom', n) : pron(per2, g2, 'nom', n), cell(stem, g2, 'nom', n), ...(cop.length ? [cop.filter((f) => !isTatan(f, cop))] : [])]
  const m = match(words, slots); if (!m.ok) defects.push({ code: 'ADJ_AGREEMENT', layer: 'syntax', note: `needs ${m.missing.map((i) => slots[i].join('/')).join(' + ')}; has ${m.extra.join(' ')}` })
  const s = o.en.toLowerCase(), bad = (code: string, note: string) => defects.push({ code, layer: 'semantics', note })
  if (w === 'lot' && !/^(let|may|please)\b/.test(s)) bad('EN_TENSE', 'लोट् (“let it be”) translated as a possibility (“may be”)')
  if (/\blet (he|she|they|we|i)\b/.test(s)) bad('EN_UNGRAMMATICAL', 'not English')
  for (const l of [1, 2, 3]) { const lat = D.adjectiveLine(k, per, n, g, 'lat', LANGS[l]).en; if (w !== 'lat' && outs[l].en === lat && !(l === 1 && w === 'lan' && /ఉన్నా|ఉంది/.test(lat))) bad('LOC_TENSE', `${LANGS[l]}: same words for ${w} as for the present`) }
  if (/ಗಿಇ/.test(outs[2].en)) bad('LOC_FORM', 'kn: ಗಿಇ is not a possible Kannada spelling')
  if (/ఉన్నాది/.test(outs[1].en)) bad('LOC_FORM', 'te: ఉన్నాది is not a word')
  defects.push(...scriptChecks(o))
  push({ verb: `adj:${k}`, construction: 'विशेषणम्', selection: `${per2} ${n} ${g2} ${w}`, sanskrit: o.fullDeva, iast: iast(o.fullDeva), en: o.en, te: outs[1].en, kn: outs[2].en, ta: outs[3].en, kind: o.kind, status: defects.length ? 'FAIL' : 'PASS', defects, notes: [] })
}
for (const per of PERS) for (const n of NUMS) for (const g of GENS) for (const w of WHENS) {
  evaluated++
  const g2: Gen = per !== 'p' && g === 'n' ? 'm' : g, outs = LANGS.map((l) => D.praiseLine(per, n, g, w, l)), o = outs[0], words: string[] = o.tokens.map((t: any) => plain(t.deva)), defects: Defect[] = []
  const all = both(O.aux.prashams[w][per][n]), obj = per === 'u' ? pron('m', 'm', 'acc', 0) : per === 'm' ? pron('u', 'm', 'acc', 0) : [...pron('p', 'm', 'acc', 0), ...pron('p', 'f', 'acc', 0)]
  const slots = [pron(per, g2, 'nom', n), obj, all.filter((f: string) => !isTatan(f, all))]
  const m = match(words, slots); if (!m.ok) defects.push({ code: 'SYNTAX', layer: 'syntax', note: `needs ${m.missing.map((i) => slots[i].join('/')).join(' + ')}; has ${m.extra.join(' ')}` })
  defects.push(...enChecks('drish', { ...MULA }, words, { kind: 'sentence', words: slots, agent: { per, g: g2, n }, category: /./ }, o.en.replace(/complimented/, 'looked'), w, n))
  if (/మెచ్చుకున్నాది/.test(outs[1].en)) defects.push({ code: 'LOC_FORM', layer: 'semantics', note: 'te: మెచ్చుకున్నాది is not a word' })
  defects.push(...scriptChecks(o))
  push({ verb: 'praise', construction: 'प्र+शंस् कर्तरि', selection: `${per} ${n} ${g2} ${w}`, sanskrit: o.fullDeva, iast: iast(o.fullDeva), en: o.en, te: outs[1].en, kn: outs[2].en, ta: outs[3].en, kind: o.kind, status: defects.length ? 'FAIL' : 'PASS', defects, notes: [] })
}
const dh = (k: string) => dhatus.get(D.STORY_SLUGS[k])
for (const verb of ['pat', 'da', 'vad', 'pracch', 'praise', 'khad', 'grah', 'drish', 'kship']) for (const g of GENS) for (const w of WHENS) {
  evaluated++
  const outs = LANGS.map((l) => D.pairedStoryLine(verb, dh('drish'), dh('grah'), dh('has'), 'p', 0, g, w, l)), o = outs[0]
  if (!o) { push({ verb: `pair:${verb}`, construction: 'companion', selection: '· · · ·', sanskrit: null, iast: null, en: null, status: 'UNSUPPORTED', defects: [], notes: ['no companion clause for this action'] }); continue }
  const words = o.fullDeva.replace('।', '').split(' ').map(plain), root = { pat: 'grah', da: 'grah', vad: 'shru', pracch: 'uttar', praise: 'has' }[verb]!
  const all = root === 'uttar' ? O.roots[O.reply.root].kartari[w].p[0][O.reply.pada] : both((O.aux[root] || O.roots[root].kartari)[w].p[0]), defects: Defect[] = [], notes: string[] = []
  const m = match(words, [[...pron('p', 'm', 'nom', 0), ...pron('p', 'f', 'nom', 0)], ...(root === 'uttar' ? [[O.reply.object]] : []), all.filter((f: string) => !isTatan(f, all))])
  if (root === 'uttar' && !o.fullDeva.includes(w === 'lan' ? 'उत्तरम् अ' : 'उत्तरं द')) defects.push({ code: 'REPLY_SANDHI', layer: 'syntax', note: 'Check उत्तरम् before the finite verb' })
  if (!m.ok) defects.push(words.some((x) => /तात्$/.test(x)) ? { code: 'TATAN', layer: 'morphology', note: `${words[1]} is blessing only (7.1.35)` } : { code: 'SYNTAX', layer: 'syntax', note: m.extra.join(' ') })
  const s = o.en.toLowerCase(); if (!(words[0] === 'सा' ? /\b(she|her)\b/ : /\b(he|him)\b/).test(s)) defects.push({ code: 'EN_AGENT', layer: 'semantics', note: 'wrong person' })
  if (/\blet (he|she)\b/.test(s)) defects.push({ code: 'EN_UNGRAMMATICAL', layer: 'semantics', note: 'not English' })
  if (!o.fullDeva.endsWith('।')) defects.push({ code: 'PUNCTUATION', layer: 'label', note: 'complete sentence without a danda' })
  if (/(న్నాది|ిరాది)/.test(outs[1].en)) defects.push({ code: 'LOC_FORM', layer: 'semantics', note: 'te: non-word past' })
  push({ verb: `pair:${verb}`, construction: 'companion', selection: `${g} ${w}`, sanskrit: o.fullDeva, iast: iast(o.fullDeva), en: o.en, te: outs[1].en, kn: outs[2].en, ta: outs[3].en, status: defects.length ? 'FAIL' : notes.length ? 'UNVERIFIED' : 'PASS', defects, notes })
}
// tips and suggestion examples: 8.3.23 and script safety; sūtra text in every script
const I = await import(path.join(ROOT, 'src/components/story/storyI18n.ts'))
for (const { name, c } of [...MODES,
  {name:'expr·after-seeing', c:{...MULA,expr:'after-seeing'} as Conv},
  {name:'expr·after-seeing·भावे', c:{family:'mula',voice:'bhave',expr:'after-seeing'} as Conv},
  {name:'expr·while-seeing', c:{...MULA,expr:'while-seeing'} as Conv},
]) {
  const variants = c.expr === 'while' ? ['drish'] : c.expr === 'while-seeing' ? ['has'] : c.krdanta === 'having-done' ? ['upavish'] : c.krdanta === 'to-be-done' ? ['da','drish']
    : c.krdanta === 'done' ? ['vad','has'] : c.family === 'nic' && c.voice !== 'bhave' ? ['drish','pracch'] : []
  for (const root of [null, ...variants]) {
  const tip = I.convExampleTip('en', c, root); if (!tip) continue
  evaluated++
  const defects: Defect[] = []
  if (/म् (?=[क-ह])/.test(tip.exampleSa)) defects.push({ code: 'TIP_SANDHI', layer: 'script', note: 'final म् before a consonant must be anusvāra (8.3.23), as in the main line' })
  if (/बालकम् .*खादय/.test(tip.exampleSa)) defects.push({ code: 'TIP_CAUSEE', layer: 'syntax', note: 'causative of खाद्: the causee stays in तृतीया (बालकेन), vārttika आदिखाद्योर्न on 1.4.52' })
  if (/शतृ \/ शानच्|क्त्वा \/ ल्यप्|यत् \/ ण्यत्/.test(tip.title)) defects.push({ code: 'CATEGORY', layer: 'label', note: 'Combined suffix label' })
  push({ verb: 'tip', construction: name, selection: root ?? '· · · ·', sanskrit: tip.exampleSa, iast: iast(tip.exampleSa), en: tip.exampleGloss, status: defects.length ? 'FAIL' : 'PASS', defects, notes: [] })
}
}
for (const s of D.MAHESHVARA_SUTRAS) { evaluated++; const t = toScript(s, 'taml'), bad = UNASSIGNED.test(t); push({ verb: 'sutra', construction: 'माहेश्वरसूत्र', selection: '· · · ·', sanskrit: s, iast: iast(s), en: '', status: bad ? 'FAIL' : 'PASS', defects: bad ? [{ code: 'SCRIPT_UNASSIGNED', layer: 'script', note: 'taml: unassigned code point (shows as a box)' }] : [], notes: [] }) }

const all = [...results.values()]
const tally = (rs: Result[]) => { const t = { PASS: 0, FAIL: 0, UNSUPPORTED: 0, UNVERIFIED: 0 } as Record<string, number>; rs.forEach((r) => t[r.status]++); return { total: rs.length, ...t } }
const basic = new Map(all.filter(r => r.sanskrit && r.construction.startsWith('mula·कर्मणि')).map(r => [[r.verb,r.selection,r.sanskrit].join('|'),r]))
for (const r of all) {
  if (!r.sanskrit || !r.construction.startsWith('nic·कर्मणि')) continue
  const other = basic.get([r.verb,r.selection,r.sanskrit].join('|'))
  if (!other) continue
  r.notes.push('Same surface form as basic passive. Causative reading requires context. The causer arranges the action.')
  if (r.status === 'PASS' && !(r.reading === 'feeding' && r.context?.en.includes('basic passive has the same form'))) r.status = 'UNVERIFIED'
  for (const l of ['en','kn','te','ta'] as const) if (strip(r[l]!) === strip(other[l]!)) {
    r.defects.push({code:'LOST_CAUSATION',layer:'semantics',note:l})
    r.status = 'FAIL'
  }
}
const by = (f: (r: Result) => string) => Object.fromEntries(uniq(all.map(f)).map((k) => [k, tally(all.filter((r) => f(r) === k))]))
const defects: Record<string, { layer: string; outputs: number; example: any }> = {}
for (const r of all) for (const code of uniq(r.defects.map((d) => d.code))) { const x = r.defects.find((d) => d.code === code)!; (defects[code] ||= { layer: x.layer, outputs: 0, example: { verb: r.verb, construction: r.construction, selection: r.selection, sanskrit: r.sanskrit, en: r.en, note: x.note } }).outputs++ }
const saOnly = all.filter((r) => r.sanskrit && r.defects.some((d) => d.layer === 'morphology' || d.layer === 'syntax')).length
const readingCounts = Object.fromEntries(['seer','respondent','feeding','laughed'].map(k => [k, tally(all.filter(r => r.reading === k))]))
const report = { readingCounts, generated: new Date().toISOString(), vidyut: O.vidyut, selectionsEvaluated: evaluated, uniqueOutputs: tally(all), sanskritErrors: saOnly, byConstruction: by((r) => r.construction), byRoot: by((r) => r.verb), defects, results: all }
const outFile = arg('--out', path.join(HERE, 'engine-results.json'))
writeFileSync(outFile, JSON.stringify(report))
console.log(JSON.stringify({ evaluated, unique: report.uniqueOutputs, outputsWithSanskritErrors: saOnly, defects: Object.fromEntries(Object.entries(defects).sort((a, b) => b[1].outputs - a[1].outputs).map(([k, v]) => [k, `${v.outputs} (${v.layer}) e.g. ${v.example.verb}/${v.example.construction} ${v.example.sanskrit} ‖ ${v.example.en} — ${v.example.note}`])) }, null, 1))
