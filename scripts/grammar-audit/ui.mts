/**
 * Browser audit of the landing page: every scene × every offered construction × every enabled toolbar option.
 *
 *   npx tsx scripts/grammar-audit/ui.mts [--url http://localhost:3000] [--out file.json]
 *
 * Reads only what is on screen and compares it with itself (toolbar ↔ sentence ↔ IAST ↔ other scripts).
 * Grammar of the sentences themselves is judged by audit.mts.
 */
import { chromium, type Page } from 'playwright'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
import { iast, toScript } from '../../src/lib/grammar/index.ts'

const arg = (k: string, d: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d }
const URL_ = arg('--url', 'http://localhost:3000')
type Check = { scene: string; construction: string; check: string; status: 'PASS' | 'FAIL'; detail: string }
type View = { reading: string; cue: string; category: string; sa: string; words: string[]; iast: string; en: string; badge: string; preview: string; previewShown: boolean; pair: string; groups: Record<string, { label: string; on: boolean; off: boolean }[]>; more: { label: string; on: boolean; off: boolean }[] }

const INIT = `(() => {
  const txt = (e) => (e?.textContent || '').replace(/\\s+/g, ' ').trim()
  const btns = (root) => [...(root?.querySelectorAll('button') || [])].map((b) => ({ label: txt(b), on: b.getAttribute('aria-pressed') === 'true', off: b.disabled }))
  const footer = () => [...document.querySelectorAll('[role=region]')].find((r) => r.className.includes('bottom-0'))
  const card = () => [...document.querySelectorAll('div')].find((d) => d.className.includes?.('bg-[#07111A]/60') && d.className.includes('rounded-2xl'))
  const settle = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0))))
  window.__a = {
    settle,
    read() {
      const c = card(), f = footer(); if (!c || !f) return null
      const sas = [...c.querySelectorAll(':scope > div[lang=sa]')], words = [...sas[0].children].filter((e) => e.tagName === 'SPAN').map(txt)
      const line = sas[0].nextElementSibling, spans = [...line.children].filter((e) => e.tagName === 'SPAN')
      const head = [...c.firstElementChild.children]
      const prev = f.querySelector('[aria-live=polite]'), psa = prev?.querySelector('[lang=sa]')
      const groups = {}
      const rows = f.firstElementChild.children, main = rows[rows.length - 1]
      for (const g of main.querySelectorAll('[role=group]')) groups[g.getAttribute('aria-label')] = btns(g)
      const note = c.querySelector('[data-reading]')
      return { reading: note?.dataset.reading || '', cue: txt(note), category: txt(head[0]), badge: txt(head[1]), sa: words.filter(Boolean).join(' '), words: words.filter(Boolean), iast: spans.length > 1 ? txt(spans[0]) : '', en: txt(spans[spans.length - 1]), preview: txt(psa), previewShown: !!psa && getComputedStyle(psa).visibility !== 'hidden' && txt(psa) !== '', pair: txt(c.querySelector('.border-t [lang=sa]')), groups, more: btns(rows[0]) }
    },
    async click(where, i) {
      const f = footer(), rows = f.firstElementChild.children
      const root = where === 'more' ? rows[0] : [...rows[rows.length - 1].querySelectorAll('[role=group]')].find((g) => g.getAttribute('aria-label') === where)
      const b = root.querySelectorAll('button')[i]; if (!b || b.disabled) return false
      b.click(); await settle(); return true
    },
    scenes() { return [...document.querySelectorAll('button[aria-pressed]')].filter((b) => b.querySelector('[lang=sa]') && !footer().contains(b)).map(txt) },
    async scene(i) { const b = [...document.querySelectorAll('button[aria-pressed]')].filter((b) => b.querySelector('[lang=sa]') && !footer().contains(b))[i]; b.click(); await settle(); await new Promise((r) => setTimeout(r, 60)); },
  }
})()`

const browser = await chromium.launch()
async function open(prefix = '', p = 0.16, extra: { dpr?: number } = {}): Promise<Page> {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  await ctx.route(/\.(webp|png|jpg|mp4|webm|m4a)(\?|$)/, (r) => r.abort())
  const page = await ctx.newPage()
  await page.addInitScript(() => localStorage.setItem('samvada.story.more.v1', '1'))
  await page.goto(URL_ + '/' + prefix, { waitUntil: 'load' })
  await page.addScriptTag({ content: INIT })
  await at(page, p); return page
}
async function at(page: Page, p: number) {
  for (let i = 0; i < 120; i++) {
    await page.evaluate((q) => { const el = [...document.querySelectorAll('div')].filter((d) => d.offsetHeight > innerHeight * 4 && d.querySelector(':scope > .sticky, :scope > * > .sticky')).pop() as HTMLElement | undefined; if (!el) return; const top = el.getBoundingClientRect().top + scrollY; window.scrollTo(0, top + (el.offsetHeight - innerHeight) * q) }, p)
    await page.waitForTimeout(100)
    if (await page.evaluate(() => { try { return !!(window as any).__a.read() } catch { return false } })) return
  }
  throw new Error('landing page never showed a sentence at p=' + p)
}
const read = (page: Page): Promise<View> => page.evaluate(() => (window as any).__a.read())
const checks: Check[] = []; let states = 0
const part = arg('--part', 'all'), run = <T,>(name: string, f: () => Promise<T>, none: T): Promise<T> => (part === 'all' || part === name ? f() : Promise.resolve(none))
const MENU = /^(Basic|Active|Less|Explicit)/
const PRON = ['अहम्', 'आवाम्', 'वयम्', 'त्वम्', 'युवाम्', 'यूयम्', 'सः', 'सा', 'तत्', 'तौ', 'ते', 'ताः', 'तानि']
const INS: Record<string, string> = { मया: 'अहम्', त्वया: 'त्वम्', तेन: 'सः', तया: 'सा' }
const bare = (w: string) => w.replace('।', '').replace(/ं$/, 'म्')

/** Checks that hold for any single screen. */
function screen(scene: string, k: string, v: View) {
  states++
  const add = (check: string, ok: boolean, detail: string) => { checks.push({ scene, construction: k, check, status: ok ? 'PASS' : 'FAIL', detail: ok ? '' : detail }) }
  const reading = /णिच्/.test(v.category) && /दर्श/.test(v.sa) ? 'seer'
    : /णिच्/.test(v.category) && /प्रश्न/.test(v.sa) ? 'respondent'
    : /णिच्/.test(v.category) && /कर्मणि/.test(v.category) && /खाद्य|खादिष/.test(v.sa) ? 'feeding'
    : /क्त$/.test(v.category) && /^हसित/.test(v.sa) ? 'laughed' : ''
  if (reading || v.reading) add('scene reading is visible and matches the construction', reading === v.reading && !!v.cue, v.sa + ' ' + v.cue)
  add('no repeated word', !v.words.some((w, i) => i && bare(w) === bare(v.words[i - 1])), v.sa)
  add('IAST matches the sentence', iast(v.sa).replace(/\s+/g, ' ') === v.iast, `${v.sa} ↔ ${v.iast}`)
  add('sentence ends in danda, phrase does not', /।$/.test(v.sa) === !v.badge, `${v.sa} [${v.badge}]`)
  for (const [g, bs] of Object.entries(v.groups)) if (bs.every((b) => b.off)) add('disabled group shows no selection', !bs.some((b) => b.on), `${g}: ${bs.filter((b) => b.on).map((b) => b.label)}`)
  // toolbar pronoun ↔ sentence
  const actor = v.words.map(bare).find((w) => PRON.includes(w)), first = bare(v.words[0])
  const personOff = Object.values(v.groups)[0].every((b) => b.off)
  if (v.previewShown && PRON.includes(v.preview)) {
    const shown = PRON.includes(first) ? first : INS[first] || null
    add('toolbar pronoun is the subject on screen', shown ? shown === v.preview || (first === 'तेन' && v.preview === 'तत्') : // तेन is also the instrumental of तत्
      /^(ताभ्याम्|आवाभ्याम्|युवाभ्याम्|अस्माभिः|युष्माभिः|ताभिः|तैः)$/.test(first), `toolbar ${v.preview}, sentence ${v.sa}`)
    if (personOff) add('no toolbar pronoun while person is off', !!actor && actor === v.preview, `toolbar still says ${v.preview} for ${v.sa}`)
  }
  // pressed toolbar buttons ↔ sentence subject
  const [who, gender, many] = Object.values(v.groups)
  if (who.some((b) => b.on) && PRON.includes(first)) {
    const idx = PRON.indexOf(first), per = idx < 3 ? 0 : idx < 6 ? 1 : 2
    add('pressed person is the subject on screen', who.findIndex((b) => b.on) === per, `${who.find((b) => b.on)!.label} pressed, sentence ${v.sa}`)
    const num = [0, 1, 2, 0, 1, 2, 0, 0, 0, 1, -1, 2, 2][idx]
    if (num >= 0 && many.some((b) => b.on)) add('pressed number is the subject on screen', many.findIndex((b) => b.on) === num, `${many.find((b) => b.on)!.label} pressed, sentence ${v.sa}`)
    const gen = ({ सः: 0, सा: 1, ताः: 1, तत्: 2, तानि: 2 } as Record<string, number>)[first]
    if (gen !== undefined && gender.some((b) => b.on)) add('pressed gender is the subject on screen', gender.findIndex((b) => b.on) === gen, `${gender.find((b) => b.on)!.label} pressed, sentence ${v.sa}`)
  }
  return add
}

/** Try every enabled option of every toolbar group; an enabled group must do something. */
async function options(page: Page, scene: string, k: string) {
  const v0 = await read(page), names = Object.keys(v0.groups)
  for (const g of names) {
    const start = v0.groups[g].findIndex((b) => b.on), seen = new Set<string>()
    const live = v0.groups[g].map((b, i) => [b, i] as const).filter(([b]) => !b.off)
    if (!live.length) continue
    for (const [, i] of live) { if (await page.evaluate(([a, b]) => (window as any).__a.click(a, b), [g, i] as const)) { const v = await read(page); screen(scene, k, v); seen.add(v.sa + v.en) } }
    if (live.length > 1) checks.push({ scene, construction: k, check: 'an enabled control changes something', status: seen.size > 1 || (g === 'Gender' && /^ताभ्यां? ?|^ताभ्याम्/.test([...seen][0] ?? '')) ? 'PASS' : 'FAIL', detail: seen.size > 1 ? '' : /^ताभ्या/.test([...seen][0] ?? '') ? 'ताभ्याम् is one form for all three genders' : `${g} is enabled but ${[...seen][0]} never changes` })
    if (start >= 0) await page.evaluate(([a, b]) => (window as any).__a.click(a, b), [g, start] as const)
  }
}

async function scenePass(p: number, only: (i: number) => boolean) {
  const page = await open('', p)
  const names: string[] = await page.evaluate(() => (window as any).__a.scenes())
  for (let s = 0; s < names.length; s++) {
    if (!only(s)) continue
    await page.evaluate((i) => (window as any).__a.scene(i), s)
    const scene = names[s], base = await read(page); screen(scene, 'default', base); await options(page, scene, 'default')
    for (let i = 0; i < base.more.length; i++) {
      const b = base.more[i]; if (b.off || MENU.test(b.label)) continue
      if (!(await page.evaluate((j) => (window as any).__a.click('more', j), i))) continue
      const v = await read(page), k = b.label
      const changed = v.sa !== base.sa || v.category !== base.category
      checks.push({ scene, construction: k, check: 'an offered construction changes the output', status: changed ? 'PASS' : 'FAIL', detail: changed ? '' : `${k} selected, still ${v.sa}` })
      screen(scene, k, v); await options(page, scene, k)
      // sub-choices that appeared (obligation form, agent)
      for (let j = base.more.length; j < v.more.length; j++) if (!v.more[j].off) { await page.evaluate((q) => (window as any).__a.click('more', q), j); const w = await read(page); screen(scene, `${k} › ${v.more[j].label}`, w); checks.push({ scene, construction: `${k} › ${v.more[j].label}`, check: 'pressed sub-choice matches the sentence', status: w.more[j]?.on && !(/^No agent/.test(v.more[j].label) && /^(मया|त्वया|तेन|तया|ताभ|अस्माभिः)/.test(w.sa)) ? 'PASS' : 'FAIL', detail: w.sa }) }
      if (/^(While looking|After seeing)/.test(k)) {
        const [person, gender, number] = Object.keys(v.groups)
        const click = (group: string, index: number) => page.evaluate(([g,i]) => (window as any).__a.click(g,i), [group,index] as const)
        await click(person, 0)
        await click(number, 0)
        const verify = async (expected: string) => {
          const actual = await read(page)
          checks.push({ scene, construction: k, check: 'first person viewing scene', status: actual.sa === expected ? 'PASS' : 'FAIL', detail: actual.sa + ' expected ' + expected })
        }
        if (k.startsWith('While looking')) {
          await click(gender, 0)
          await verify('अहं तां पश्यन् हसामि।')
          await click(gender, 1)
          await verify('अहं तां पश्यन्ती हसामि।')
        } else {
          await verify('अहं तां दृष्ट्वा हसामि।')
          const impersonal = v.more.findIndex(b => b.label.startsWith('Impersonal') && !b.off)
          if (impersonal >= 0) {
            await click('more', impersonal)
            await verify('मया तां दृष्ट्वा हस्यते।')
          }
        }
      }
      if (k.startsWith('Causative')) {
        const passive = v.more.findIndex(b => b.label.startsWith('Passive') && !b.off)
        if (passive >= 0) {
          await page.evaluate((q) => (window as any).__a.click('more', q), passive)
          const pv = await read(page)
          screen(scene, 'Causative passive', pv)
          for (const [idx, item] of pv.more.entries()) if (/^(No agent|With agent)/.test(item.label) && !item.off) {
            await page.evaluate((q) => (window as any).__a.click('more', q), idx)
            screen(scene, 'Causative passive ' + item.label, await read(page))
          }
        }
      }
      const fresh = await read(page); const na = fresh.more.find((x) => x.on && /^No agent/.test(x.label)); if (na) { /* covered above */ }
      if (v.more.some((x) => x.on && /^No agent/.test(x.label))) checks.push({ scene, construction: k, check: '“No agent” is not pressed while an agent is shown', status: /^(मया|त्वया|तेन|तया|तैः|ताभ|अस्माभिः|आवाभ)/.test(v.sa) ? 'FAIL' : 'PASS', detail: v.sa })
      await page.evaluate(() => (window as any).__a.click('more', 0)) // Basic
      await page.evaluate(() => (window as any).__a.click('more', 2)) // Active
    }
  }
  await page.context().close()
}

/** A construction chosen in one scene, then another scene: buttons and sentence must still agree. */
async function carryOver() {
  const page = await open('', 0.16), names: string[] = await page.evaluate(() => (window as any).__a.scenes())
  for (const label of ['Being done', 'Passive', 'Causative', 'Agent noun', 'Obligation', 'Wants to do', 'Doing', 'Action noun'])
    for (let from = 0; from < 7; from++) for (const to of [2, (from + 1) % 7]) {
      if (from === to) continue
      await page.evaluate((i) => (window as any).__a.scene(i), from)
      const v = await read(page), i = v.more.findIndex((b) => b.label.startsWith(label) && !b.off); if (i < 0) continue
      if (!v.more[i].on) await page.evaluate((q) => (window as any).__a.click('more', q), i)
      await page.evaluate((q) => (window as any).__a.scene(q), to)
      const w = await read(page), on = w.more.find((b) => b.label.startsWith(label))
      screen(names[to], `${label} carried from ${names[from]}`, w)
      const plainNow = /तिङन्त/.test(w.category) && !/कर्मणि|णिच्|भावे/.test(w.category)
      checks.push({ scene: names[to], construction: `${label} carried from ${names[from]}`, check: 'pressed construction is the one on screen', status: on && on.on === !plainNow ? 'PASS' : 'FAIL', detail: `${label} pressed=${on?.on} disabled=${on?.off}, ${w.category}: ${w.sa}` })
      await page.evaluate(() => (window as any).__a.click('more', 0)); await page.evaluate(() => (window as any).__a.click('more', 2))
    }
  await page.context().close()
}

/** Follow the scroll (no clicks): the toolbar must describe what is on screen; then change one thing only. */
async function scrollFollow(range: number[]) {
  const page = await open('', range[0])
  for (const p of range) {
    await at(page, p); await page.waitForTimeout(80)
    const v = await read(page); screen(`scroll ${p}`, 'untouched', v)
  }
  for (const p of range) for (const [g, i, what] of [['when', 1, 'tense'], ['howMany', 2, 'number']] as const) {
    await page.reload(); await page.addScriptTag({ content: INIT }); await at(page, p); await page.waitForTimeout(80)
    const v = await read(page), group = Object.keys(v.groups)[g === 'when' ? 3 : 2]
    if (!(await page.evaluate(([a, b]) => (window as any).__a.click(a, b), [group, i] as const))) continue
    const w = await read(page), PER = (s: string) => { const x = PRON.indexOf(bare(s.split(' ')[0])); return x < 0 ? s.split(' ')[0].slice(0, 3) : String(x < 3 ? 0 : x < 6 ? 1 : 2) }
    const ok = g === 'when' ? bare(w.words[0]) === bare(v.words[0]) : PER(w.sa) === PER(v.sa)
    checks.push({ scene: `scroll ${p}`, construction: `change ${what} only`, check: 'changing one control keeps the rest', status: ok ? 'PASS' : 'FAIL', detail: ok ? '' : `${v.sa} → ${w.sa}` })
  }
  await page.context().close()
}

/** The same clicks in Telugu, Kannada and Tamil script must give the same Sanskrit. */
async function scripts(prefix: '' | 'te' | 'kn' | 'ta') {
  const page = await open(prefix), n = 10, out: { k: string; v: View }[] = []
  for (let s = 0; s < n; s++) {
    await page.evaluate((i) => (window as any).__a.scene(i), s); const base = await read(page); out.push({ k: `${s}`, v: base })
    for (let i = 0; i < base.more.length; i++) { if (base.more[i].off || i === 0 || i === 2) continue; if (await page.evaluate((q) => (window as any).__a.click('more', q), i)) out.push({ k: `${s}/${i}`, v: await read(page) }); await page.evaluate(() => (window as any).__a.click('more', 0)); await page.evaluate(() => (window as any).__a.click('more', 2)) }
  }
  await page.context().close(); return out
}

const t0 = Date.now()
const none = undefined as void, SCROLL = [0.16, 0.21, 0.27, 0.32, 0.38, 0.42, 0.47, 0.5, 0.52, 0.55, 0.695, 0.71, 0.725, 0.74, 0.755, 0.77, 0.785, 0.795]
await Promise.all([
  run('scenes1', () => Promise.all([scenePass(0.16, (i) => i < 2), scenePass(0.16, (i) => i >= 2 && i < 4), scenePass(0.16, (i) => i >= 4 && i < 6), scenePass(0.16, (i) => i >= 6)]).then(() => {}), none),
  run('scenes2', () => Promise.all([scenePass(0.7, (i) => i < 2), scenePass(0.7, (i) => i >= 2 && i < 4), scenePass(0.7, (i) => i >= 4)]).then(() => {}), none),
  run('state', () => Promise.all([carryOver(), ...[0, 1, 2].map((k) => scrollFollow(SCROLL.filter((_, i) => i % 3 === k)))]).then(() => {}), none),
])
const [d, te, kn, ta] = await run('scripts', () => Promise.all([scripts(''), scripts('te'), scripts('kn'), scripts('ta')]), [[], [], [], []] as { k: string; v: View }[][])
for (const [sc, l] of [['telu', te], ['knda', kn], ['taml', ta]] as const) for (const { k, v } of l) {
  const ref = d.find((x) => x.k === k); if (!ref) { checks.push({ scene: k, construction: sc, check: 'same options in every script', status: 'FAIL', detail: 'missing in Devanagari' }); continue }
  // word by word: Tamil splits superscripts across the highlight, so compare without them too
  const want = ref.v.words.map((w) => toScript(w, sc)).join(' ')
  checks.push({ scene: k, construction: sc, check: 'script switch changes only the script', status: want === v.sa ? 'PASS' : 'FAIL', detail: want === v.sa ? '' : `${want} ↔ ${v.sa}` })
  checks.push({ scene: k, construction: sc, check: 'no Devanagari left in the translation', status: /[\u0904-\u0963]/.test(v.en) ? 'FAIL' : 'PASS', detail: v.en })
}
await browser.close()
const sum: Record<string, { PASS: number; FAIL: number; example?: string }> = {}
for (const c of checks) { const s = (sum[c.check] ||= { PASS: 0, FAIL: 0 }); s[c.status]++; if (c.status === 'FAIL' && !s.example) s.example = `${c.scene} / ${c.construction}: ${c.detail}` }
const uniqFails = [...new Map(checks.filter((c) => c.status === 'FAIL').map((c) => [`${c.scene}|${c.construction}|${c.check}|${c.detail}`, c])).values()]
const report = { url: URL_, generated: new Date().toISOString(), seconds: Math.round((Date.now() - t0) / 1000), screensRead: states, checks: checks.length, passed: checks.filter((c) => c.status === 'PASS').length, failed: checks.filter((c) => c.status === 'FAIL').length, summary: sum, failures: uniqFails }
writeFileSync(arg('--out', path.join(import.meta.dirname, 'ui-results.json')), JSON.stringify(report, null, 1))
console.log(JSON.stringify({ ...report, failures: uniqFails.length }, null, 1))
