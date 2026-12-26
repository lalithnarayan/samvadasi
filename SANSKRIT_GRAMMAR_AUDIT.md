# Sanskrit grammar audit: landing page

26 December 2026 · branch `feat/scroll-story-landing` · Vidyut 0.4.0

## Looking and laughing · 26 December 2026

The [current report](SANSKRIT_GRAMMAR_AUDIT.json) covers 44,742 selections and 6,374 distinct records. Of these, 6,307 passed and 67 remain unsupported. No records failed or remain unverified under the current checks. All 104 unit tests and 12,090 browser checks passed, including seven first-person toolbar checks. Type checking and the production build succeeded.

The looking and laughing scenes offer **While looking** and **After seeing** in the present tense. The first uses शतृ, which agrees with the viewer. The second uses invariant दृष्ट्वा. Both share the same subject with the main verb. First and second persons look at her. Third-person examples retain the scene partner. In the laughing scene, **After seeing** also combines with **Impersonal**. The person seen is the object of दृश्, so हस् remains intransitive. The standalone phrase and the original “while laughing” construction remain available.

## Third review · historical results

The third review covered 44,198 selections and 6,292 distinct records. Of these, 6,225 passed and 67 remain unsupported. No records failed or remain unverified under the current checks. The production build, all 100 unit tests and 11,861 browser checks passed.

All 399 previously flagged selections are still present with the same multiplicities. Each has a reading and a separate explanation in all four languages. The report retains the prior totals under `roundTwo`.

| Reading | Records | What the learner sees |
|---|---:|---|
| दृश् | 155 | अहं त्वाम् आम्रं दर्शयामि। “I show you the mango.” The person sees the mango. |
| प्रच्छ् | 155 | अहं त्वां प्रश्नं प्रच्छयामि। “I make someone ask you a question.” The addressee receives the question. |
| खाद् | 80 | मया आम्रं खाद्यते। In the causative scene, I arrange for someone else to eat the mango. The same words also permit a basic passive reading. |
| हस् | 9 | हसिता describes one who laughed. Active क्त remains available across three genders and three numbers, with a register note. |

The case analysis follows the examples and commentary on [1.4.51](https://sanskritdocuments.org/~sanskrit/learning_tools/sarvanisutrani/1.4.51.htm) for the person questioned and [1.4.52](https://sanskritdocuments.org/~sanskrit/learning_tools/sarvanisutrani/1.4.52.htm) for the viewer and the खाद् exception. [3.4.72](https://sanskritdocuments.org/~sanskrit/learning_tools/sarvanisutrani/3.4.72.htm) licenses active क्त with intransitives. The conversational label is editorial. Vidyut independently checks the forms, including प्रश्नम्. These checks establish the intended scene readings. Other readings can remain possible in isolation, and native review of the Indic translations is still outstanding.

## Second review · historical results

The second review accounted for 44,197 selections, including ten additional contextual examples. The 6,291 distinct records comprise 5,825 passes, 399 requiring review, 67 unsupported combinations and zero detected failures. Each record carries a count. All 97 unit tests and 11,744 browser checks passed. The production build and type check succeeded.

- Kannada statements use ತಿನ್ನುತ್ತೀಯೆ and the same declarative ending across the shared present paradigm. The audit checks every Kannada field.
- All 301 basic भावे outputs, including the 15 previously flagged futures, use personal translations in four languages. The Sanskrit retains instrumental agency and third-person singular agreement.
- The 310 personal causatives of दृश् and प्रच्छ् show one possible causee reading. Context can select another reading. Another 80 causatives of खाद् coincide with basic passives. The audit compares their translations without grammar tags. The other 16 previous overlaps now differ because basic दृश् prefers द्रक्ष्यते. The optional futures remain in the paradigms.
- Nine active हस् participles remain valid and flagged for register. For वद्, उदितम् means “what was said” and सा उदितवती expresses completed speech. The former now has one invariant reading, reducing redundant gender and number checks.
- The reply uses उत्तरम् with दा, following the [Karnataka Class 8 textbook, printed page 101](https://cdn1.byjus.com/wp-content/uploads/2022/09/KSEEB-Class-8-Sanskrit-3rd-Language-Textbook.pdf#page=111). All 45 finite choices are checked against the independent paradigm.
- The toolbar resolves individual suffixes. तव्यत् and अनीयर् overlap in meaning. Context determines the strength of obligation.
- Unsupported records separate 32 grammatical exclusions, 27 scene conflicts and eight implementation gaps. Uncommon usage remains available. Native review of the Indic wording is outstanding.

## First review · historical results

The remaining sections document the earlier run. Its counts, examples and open issues describe that version only.

Every combination the landing page can produce was checked before and after the fixes.

| | Before | After |
|---|---:|---:|
| Selections evaluated (root × construction × person × number × gender × tense × agent) | 44,187 | 44,187 |
| Different outputs | 7,047 | 6,289 |
| PASS | 1,438 | 5,832 |
| FAIL (any layer: Sanskrit, translation, label or toolbar state) | 5,358 | 0 |
| of which the **Sanskrit itself** was wrong | 871 | 0 |
| UNSUPPORTED (not grammatical for the root, or not offered) | 57 | 67 |
| UNVERIFIED (needs a scholar) | 194 | 390 |

| Browser checks | Before: checks | Failed | After: checks | Failed |
|---|---:|---:|---:|---:|
| Scenes, first group | 7,020 | 712 | 6,117 | 0 |
| Scenes, second group | 5,627 | 408 | 4,225 | 0 |
| Switching and scrolling | 887 | 198 | 760 | 0 |
| Script switching | 678 | 276 | 672 | 0 |
| **Total** | 14,212 | 1,594 | 11,774 | 0 |

**Zero failures does not mean 100% grammatical accuracy.** It means nothing breaks a rule that the audit knows. Three limits:

1. **Telugu, Kannada and Tamil wording has not been read by a native speaker.** The new wording and most of its checks were written by the same author. The checks catch the wrong person, wrong tense, a missing agent or the wrong script. They cannot tell whether a phrase sounds natural. PASS for these languages means only that.
2. 390 outputs are left for expert review and were not changed. See "Expert review".
3. The checker was corrected while the fixes were being made (see "How it was checked"). The engine baseline was re-run with the final checker. The browser baseline was not, so about ten of its failures may be checker errors.

## The three reported defects

| Report | Finding |
|---|---|
| `आम्रस्य आम्रस्य खादनम्` | **Not reproduced.** The code was already giving `आम्रस्य खादनम्` when the baseline was taken; the story files had been edited shortly before. A test now forbids any repeated word. |
| `मम ग्रहणम्` | **Not reproduced**, for the same reason: it already gave `मया आम्रस्य ग्रहणम्`. The reverse error was real: intransitive roots gave `मया हसनम्`, which should be `मम हसनम्` (D7). |
| Toolbar keeps अहम् after its controls are disabled | **Reproduced, and widespread:** it was the largest group of browser failures (D2). Fixed. |

## How it was checked

- **Expected forms** come from Vidyut (`scripts/grammar-audit/oracle.py` → `oracle.json`), never from the app. Vidyut cannot derive the future शतृ and कर्मणि शानच् directly, so those two are built by rule.
- **Case, agreement and valency** rules are written in `scripts/grammar-audit/audit.mts`, separately from the app code. Morphology, syntax and semantics are judged apart.
- **The toolbar** is operated in a real browser by `scripts/grammar-audit/ui.mts`: every scene, every offered construction and every enabled option, plus switching and scrolling.
- **Regressions** are covered by `src/components/story/storyGrammar.test.ts`, which runs with `npm test`.

Checker corrections made along the way: तेन is accepted for तत् as well as सः; ताभ्याम् is accepted as one form for all genders; a Telugu participle followed by a noun or pronoun is no longer read as a finite verb; a check for full stops on adjective translations was dropped as a style matter. A check for "I … let us" was added.

To run it again:

```
.venv/bin/python scripts/grammar-audit/oracle.py
npx tsx scripts/grammar-audit/audit.mts
npx tsx scripts/grammar-audit/ui.mts --part scenes1    # also scenes2, state, scripts; needs the dev server
```

## Defects found and fixed

To reproduce: open the landing page as it was before the fixes, pick the scene (root), open **More**, and choose the options shown.
Severity: **High** = wrong Sanskrit is taught. **Medium** = wrong meaning, or misleading controls. **Low** = labels and presentation.

Files: `storyData.ts`, `storyKrdanta.ts`, `storyI18n.ts`, `storyIndic.ts` and `StoryFooter.tsx` are in `src/components/story/`; `StoryLanding.tsx` is in `src/components/pages/`; `forms.ts` and `script.ts` are in `src/lib/grammar/`.

| # | Severity | Steps | Was | Now | Why | Where and how it was fixed |
|---|---|---|---|---|---|---|
| D1 | High | खाद् · request · he/she, or you | `सा आम्रं खादतात्।` | `सा आम्रं खादतु।` / `त्वम् आम्रं खाद।` | The तातङ् ending is for blessing only (7.1.35) | `forms.ts` `tinCell`: request form first, तातङ् kept as an alternative. **Affects the whole site.** |
| D2 | Medium | Any participle, after choosing I / two / feminine | Disabled choices still changed the output; toolbar showed अहम् beside `सा …` | Toolbar and sentence always agree | One selection must drive both | `storyKrdanta.ts` `getControlCapabilities`, `normalizeSelection`; `StoryLanding.tsx` passes the same value to both |
| D3 | High | खाद् · Has done · neuter · I | `अहम् आम्रं खादितवत्।` | `अहम् आम्रं खादितवान्।` | क्तवतु agrees with the speaker; अहम् is not neuter here | `normalizeSelection` |
| D4 | High | दृश् or प्रच्छ् · Being done | `पृच्छ्यमानं ताम्` | `पृच्छ्यमानः सः` | A passive participle agrees with its patient, in the nominative | `storyData.ts` `buildParticiple`, `patientAgreement` |
| D5 | High | Adjective happy / calm / joyful / satisfied · neuter | `तत् प्रसन्नः।` | `तत् प्रसन्नम्।` | Agreement in gender | `ADJ_FORMS` now requires neuter forms |
| D6 | High | मधुर · many | `आम्राणि मधुरानि।` | `आम्राणि मधुराणि।` | न् → ण् after र् (8.4.2) | `ADJ_FORMS` |
| D7 | High | हस्, स्था, वद्, उपविश् · Action noun · by me | `मया हसनम्` | `मम हसनम्` | Agent of a कृत् is genitive (2.3.65); instrumental only when the object is also named (2.3.66) | `lyutAgentCase` |
| D8 | High | Same roots · Causative + Impersonal | Offered | Disabled | The causative of an intransitive is transitive (1.4.52), so भावे is impossible (3.4.69) | `isVoiceSupported` |
| D9 | High | पत् · Causative; Action noun · by me | `आम्रं पातयति।`, `मया आम्रस्य पतनम्` | Disabled | The mango neither causes the fall nor has a second agent | `isVoiceSupported`, `getControlCapabilities` |
| D10 | High | वद् · Obligation · to be done | `उद्यम्` | `वाद्यम्` | क्यप् on वद् needs a preceding word (3.1.106, ब्रह्मोद्यम्); alone it takes ण्यत् | `VERB_SPECS.vad` |
| D11 | High | Any root · While doing | `आम्रं खादन्ती` (same as Doing) | `सा आम्रं खादन्ती हसति।` | "While" needs a second action by the same person | `buildExpression`, `WHILE_MAIN` |
| D12 | Medium | प्रच्छ् or दृश् · Passive | `तेन सा पृच्छ्यते।` "He is asked by him." | "She is asked by him." | The translation must name the same patient | `storyI18n.ts` `enArgs` |
| D13 | Medium | Passive · agent choices | "No agent" pressed while तया was shown; me/you/him did nothing | "No agent" or "With agent"; the person controls say who | A control must do what it says | `StoryFooter.tsx` `agentOptions` |
| D14 | Medium | Request, wants, can, causative | "Let he eat", "Let me eat" for two people, "make eat the mango" | "Let him eat", "Let us two eat", "make someone eat the mango" | Case, number and causee were lost in English | `enClause`, `enBe`: one builder for every construction |
| D15 | Medium | Telugu, Kannada, Tamil · participles, action nouns, obligation | Translated as full present sentences | Translated as phrases, with the right tense and agent | A phrase is not a sentence | New `storyIndic.ts`: one conjugator per language |
| D16 | Medium | Telugu · past · she | Forms that are not Telugu words (‑ాది) | `తిన్నది`, `నిలబడింది` … | Irregular pasts | `storyIndic.ts` |
| D17 | Medium | Telugu, Kannada, Tamil · "I" · request | "let us" verb with "I" | Singular form; one "you" now gets the familiar form | Person agreement | `storyIndic.ts` `conjugate` |
| D18 | Medium | Praise scene · any construction | 16 choices that changed nothing | Not offered | No dead controls | `COUPLE2_ITEMS`, `storyAvailability` |
| D19 | Medium | While scrolling, change one control | Person and tense jumped too | Only that control changes | Start from what is on screen | `StoryLanding.tsx` `handleFooterChange` |
| D20 | Medium | Causative · tip | `माता बालकम् आम्रम् खादयति` | `माता बालकेन आम्रं खादयति` | For खाद् the causee stays instrumental (vārttika आदिखाद्योर्न on 1.4.52) | `rawExampleTip` |
| D21 | Low | Highlighted endings; tips | `क्षिप्यमाणम् बीजम्` beside IAST `ṃ` | `क्षिप्यमाणं बीजम्` | म् → ं before a consonant (8.3.23) | `finalizeOutput`, `joinWithAnusvara` |
| D22 | Low | Tamil script · ॠ, ऌ | Unassigned characters (boxes) | Tamil letters | A plain block shift does not work | `script.ts`. **Affects the whole site.** |
| D23 | Low | Labels | "शतृ / शानच्" for शतृ words; Devanagari inside other scripts; missing danda | Actual suffix, reader's script, danda added | Labels must describe the word shown | `storyData.ts` builders, `convTag` |

No fix replaces text in a finished sentence. Sentences are now built from roles (agent, patient, recipient) that are declined by one table, so a construction chooses only the case.

### Outputs affected, by check

| Check | Layer | Before | After |
|---|---|---:|---:|
| `CATEGORY` | label | 302 | 0 |
| `KIND` | label | 147 | 0 |
| `PUNCTUATION` | label | 75 | 0 |
| `ROLE` | label | 2 | 0 |
| `TATAN` | morphology | 127 | 0 |
| `WRONG_FORM` | morphology | 41 | 0 |
| `HIGHLIGHT` | script | 24 | 0 |
| `TIP_SANDHI` | script | 19 | 0 |
| `SCRIPT_UNASSIGNED` | script | 11 | 0 |
| `LOC_SCRIPT` | semantics | 3358 | 0 |
| `LOC_FORM` | semantics | 1206 | 0 |
| `EN_UNGRAMMATICAL` | semantics | 765 | 0 |
| `EN_NUMBER` | semantics | 756 | 0 |
| `LOC_NOT_PHRASE` | semantics | 610 | 0 |
| `EN_CAUSATIVE` | semantics | 390 | 0 |
| `EN_TENSE` | semantics | 240 | 0 |
| `EN_AGENT` | semantics | 207 | 0 |
| `EN_PATIENT` | semantics | 162 | 0 |
| `LOC_EXTRA` | semantics | 147 | 0 |
| `EN_OBJECT_MISMATCH` | semantics | 141 | 0 |
| `LOC_EXTRA_AGENT` | semantics | 140 | 0 |
| `LOC_PERSON` | semantics | 40 | 0 |
| `LOC_TENSE` | semantics | 24 | 0 |
| `EN_OBJECT_MISSING` | semantics | 11 | 0 |
| `EN_EXTRA` | semantics | 8 | 0 |
| `HIDDEN_STATE` | state | 657 | 0 |
| `INVALID_COMBINATION` | syntax | 330 | 0 |
| `SYNTAX` | syntax | 197 | 0 |
| `WHILE_SAME_AS_DOING` | syntax | 147 | 0 |
| `ADJ_AGREEMENT` | syntax | 65 | 0 |
| `TIP_CAUSEE` | syntax | 4 | 0 |

One output can fail several checks.

## By construction

"Sanskrit right" ignores translation and label errors.

| Construction | Before: outputs | Sanskrit right | All layers right | After: outputs | PASS | FAIL | UNSUPPORTED | UNVERIFIED |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| mula·कर्तरि | 765 | 95% | 80% | 765 | 765 | 0 | 0 | 0 |
| mula·कर्मणि | 376 | 100% | 45% | 382 | 346 | 0 | 6 | 30 |
| mula·कर्मणि, no agent | 71 | 58% | 0% | 32 | 24 | 0 | 6 | 2 |
| mula·भावे | 301 | 100% | 53% | 308 | 286 | 0 | 7 | 15 |
| nic·कर्तरि | 691 | 92% | 78% | 678 | 526 | 0 | 2 | 150 |
| nic·कर्मणि | 376 | 100% | 13% | 382 | 226 | 0 | 6 | 150 |
| nic·कर्मणि, no agent | 71 | 56% | 0% | 32 | 16 | 0 | 6 | 10 |
| nic·भावे | 301 | 0% | 0% | 12 | 1 | 0 | 11 | 0 |
| expr·wants | 751 | 100% | 0% | 752 | 751 | 0 | 1 | 0 |
| expr·can | 751 | 100% | 0% | 752 | 751 | 0 | 1 | 0 |
| expr·repeatedly | 766 | 95% | 0% | 766 | 766 | 0 | 0 | 0 |
| expr·while | 148 | 1% | 0% | 94 | 94 | 0 | 0 | 0 |
| कृत्·doing | 148 | 100% | 0% | 94 | 94 | 0 | 0 | 0 |
| कृत्·being-done | 16 | 50% | 0% | 12 | 7 | 0 | 5 | 0 |
| कृत्·done | 127 | 94% | 0% | 46 | 28 | 0 | 0 | 18 |
| कृत्·has-done | 274 | 78% | 0% | 214 | 214 | 0 | 0 | 0 |
| कृत्·having-done | 12 | 92% | 8% | 12 | 12 | 0 | 0 | 0 |
| कृत्·to-do | 12 | 92% | 0% | 12 | 12 | 0 | 0 | 0 |
| कृत्·must-do | 23 | 65% | 0% | 12 | 11 | 0 | 1 | 0 |
| कृत्·should-do | 23 | 65% | 0% | 12 | 11 | 0 | 1 | 0 |
| कृत्·to-be-done | 20 | 55% | 0% | 12 | 8 | 0 | 4 | 0 |
| कृत्·going-to-do | 148 | 100% | 0% | 94 | 94 | 0 | 0 | 0 |
| कृत्·doer | 91 | 100% | 1% | 92 | 91 | 0 | 1 | 0 |
| कृत्·act-of-doing | 14 | 100% | 7% | 14 | 14 | 0 | 0 | 0 |
| कृत्·act-of-doing·me | 14 | 50% | 7% | 12 | 11 | 0 | 1 | 0 |
| कृत्·act-of-doing·you | 14 | 50% | 7% | 12 | 11 | 0 | 1 | 0 |
| कृत्·act-of-doing·him | 14 | 50% | 7% | 12 | 11 | 0 | 1 | 0 |
| कृत्·act-of-doing·her | 14 | 50% | 7% | 12 | 11 | 0 | 1 | 0 |
| कृत्·act-of-doing·us | 14 | 50% | 7% | 12 | 11 | 0 | 1 | 0 |
| विशेषणम् | 450 | 86% | 1% | 450 | 450 | 0 | 0 | 0 |
| प्र+शंस् कर्तरि | 105 | 86% | 71% | 105 | 105 | 0 | 0 | 0 |
| companion | 75 | 88% | 0% | 79 | 60 | 0 | 4 | 15 |
| माहेश्वरसूत्र | 14 | 100% | 93% | 14 | 14 | 0 | 0 | 0 |

## By root and scene

| Root or scene | Before: outputs | Sanskrit right | All layers right | After: outputs | PASS | FAIL | UNSUPPORTED | UNVERIFIED |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| khad | 611 | 96% | 26% | 607 | 605 | 0 | 2 | 0 |
| pat | 80 | 54% | 18% | 69 | 50 | 0 | 19 | 0 |
| stha | 625 | 83% | 26% | 533 | 511 | 0 | 7 | 15 |
| pracch | 719 | 88% | 23% | 607 | 450 | 0 | 2 | 155 |
| upavish | 625 | 83% | 26% | 533 | 526 | 0 | 7 | 0 |
| has | 625 | 83% | 26% | 533 | 517 | 0 | 7 | 9 |
| da | 701 | 91% | 23% | 607 | 589 | 0 | 2 | 16 |
| grah | 376 | 94% | 16% | 377 | 370 | 0 | 7 | 0 |
| vad | 626 | 83% | 26% | 533 | 518 | 0 | 6 | 9 |
| drish | 719 | 88% | 23% | 607 | 434 | 0 | 2 | 171 |
| kship | 611 | 96% | 26% | 607 | 605 | 0 | 2 | 0 |
| adj:happy | 105 | 86% | 0% | 105 | 105 | 0 | 0 | 0 |
| adj:calm | 105 | 86% | 0% | 105 | 105 | 0 | 0 | 0 |
| adj:joyful | 105 | 86% | 0% | 105 | 105 | 0 | 0 | 0 |
| adj:ripe | 15 | 100% | 20% | 15 | 15 | 0 | 0 | 0 |
| adj:sweet | 15 | 67% | 13% | 15 | 15 | 0 | 0 | 0 |
| adj:full | 105 | 86% | 0% | 105 | 105 | 0 | 0 | 0 |
| praise | 105 | 86% | 71% | 105 | 105 | 0 | 0 | 0 |
| pair:pat | 15 | 80% | 0% | 15 | 15 | 0 | 0 | 0 |
| pair:da | 15 | 80% | 0% | 15 | 15 | 0 | 0 | 0 |
| pair:vad | 15 | 100% | 0% | 15 | 15 | 0 | 0 | 0 |
| pair:pracch | 15 | 100% | 0% | 15 | 0 | 0 | 0 | 15 |
| pair:praise | 15 | 80% | 0% | 15 | 15 | 0 | 0 | 0 |
| pair:khad | 0 | – | – | 1 | 0 | 0 | 1 | 0 |
| pair:grah | 0 | – | – | 1 | 0 | 0 | 1 | 0 |
| pair:drish | 0 | – | – | 1 | 0 | 0 | 1 | 0 |
| pair:kship | 0 | – | – | 1 | 0 | 0 | 1 | 0 |
| tip | 28 | 86% | 32% | 28 | 28 | 0 | 0 | 0 |
| sutra | 14 | 100% | 93% | 14 | 14 | 0 | 0 | 0 |

## Expert review

Nothing here was changed.

| Question | Example |
|---|---|
| Causatives of दृश् and प्रच्छ् can take two objects, so the sentence may be read two ways. Is it clear to a learner? (310 outputs) | `सा तं दर्शयति।`: "makes someone look at him" or "shows it to him" |
| The optional चिण्वद् future passive (6.4.62) is correct but rarer. Prefer the common form? (63) | `दायिष्यते` or `दास्यते` |
| उत्तरति for "replies" is modern usage; classically it means "crosses over". (15) | `सा उत्तरति।` or `सा प्रतिवदति।` |
| Can a person be उदित "having spoken"? क्त of वद् is normally passive. (9) | `उदितः` |
| हसित of a person is allowed (3.4.72) but mostly impersonal. (9) | `हसितः` |
| Only म् → ं is applied between words. Should other sandhi be shown? | `सः खादति`, not `स खादति` |
| Feminine participles with an optional नुम् show one form only. | `पृच्छन्ती` / `पृच्छती` |
| All Telugu, Kannada and Tamil landing-page sentences need a native reader, passives and causative passives first. | `storyIndic.ts` |

## Not supported

- **ग्रह्** has no passive or causative on the page: the app has no derived data for them, though the forms exist (`गृह्यते`, `ग्राहयति`).
- **स्था, हस्, उपविश्** do not offer the यत्/ण्यत् form; **पत्** does not offer obligation or agent noun.
- **Passive causative of intransitives** is not offered, because it would need a person the scene does not show.

## Outside this audit

- The लोट् fix (D1) changes about 220 sentences on the phrase and pack pages. No recorded audio used the old forms. `data/generated/audio-texts.json` still lists them and should be regenerated before recording more.
- On a 390-pixel-wide phone the toolbar covers part of the sentence card. The fixes did not change that layout.
- A production build was not run, because it could disturb the running dev server.

## Files

- `SANSKRIT_GRAMMAR_AUDIT.json`: every result after the fixes, plus the before and after totals.
- `scripts/grammar-audit/results/baseline.json.gz`: every result before the fixes.
