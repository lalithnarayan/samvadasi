import { viewingScene, viewedGender, finiteRoles } from './storyRoles'
/**
 * Telugu, Kannada and Tamil wording for the story sentences.
 *
 * One conjugator per language works from verb stems; every construction (finite, passive, causative, participle,
 * noun, ability …) is put together from those stems, so each says what its Sanskrit says. The stems and joins
 * were written by hand and still need a native reader: see "Expert review" in SANSKRIT_GRAMMAR_AUDIT.md.
 */
import type { Num } from '@/lib/grammar'
import type { Lang } from '@/lib/i18n'
import type { ConvModeSelection, StoryGender, StoryPerson, StoryVerbKey, StoryWhen } from './storyData'
import { VERB_SPECS, type KrdantaKey } from './storyKrdanta'

export type IndicLang = Exclude<Lang, 'en'>
type Sel = { per: StoryPerson; num: Num; gen: StoryGender }

export const PRONOUN_GLOSS: Record<Lang, Record<StoryPerson, Record<StoryGender, [string, string, string]>>> = {
  en: {
    u: { m: ['I', 'we two', 'we'], f: ['I', 'we two', 'we'], n: ['I', 'we two', 'we'] },
    m: { m: ['you', 'you two', 'you all'], f: ['you', 'you two', 'you all'], n: ['you', 'you two', 'you all'] },
    p: { m: ['he', 'they two', 'they'], f: ['she', 'they two', 'they'], n: ['it', 'they two', 'they'] },
  },
  te: {
    u: { m: ['నేను', 'మేమిద్దరం', 'మేము'], f: ['నేను', 'మేమిద్దరం', 'మేము'], n: ['నేను', 'మేమిద్దరం', 'మేము'] },
    m: { m: ['నువ్వు', 'మీరిద్దరు', 'మీరు'], f: ['నువ్వు', 'మీరిద్దరు', 'మీరు'], n: ['నువ్వు', 'మీరిద్దరు', 'మీరు'] },
    p: { m: ['అతను', 'వారిద్దరు', 'వారు'], f: ['ఆమె', 'వారిద్దరు', 'వారు'], n: ['అది', 'అవి రెండూ', 'అవి'] },
  },
  kn: {
    u: { m: ['ನಾನು', 'ನಾವಿಬ್ಬರು', 'ನಾವು'], f: ['ನಾನು', 'ನಾವಿಬ್ಬರು', 'ನಾವು'], n: ['ನಾನು', 'ನಾವಿಬ್ಬರು', 'ನಾವು'] },
    m: { m: ['ನೀನು', 'ನೀವಿಬ್ಬರು', 'ನೀವು'], f: ['ನೀನು', 'ನೀವಿಬ್ಬರು', 'ನೀವು'], n: ['ನೀನು', 'ನೀವಿಬ್ಬರು', 'ನೀವು'] },
    p: { m: ['ಅವನು', 'ಅವರಿಬ್ಬರು', 'ಅವರು'], f: ['ಅವಳು', 'ಅವರಿಬ್ಬರು', 'ಅವರು'], n: ['ಅದು', 'ಅವು ಎರಡು', 'ಅವು'] },
  },
  ta: {
    u: { m: ['நான்', 'நாம் இருவர்', 'நாம்'], f: ['நான்', 'நாம் இருவர்', 'நாம்'], n: ['நான்', 'நாம் இருவர்', 'நாம்'] },
    m: { m: ['நீ', 'நீங்கள் இருவர்', 'நீங்கள்'], f: ['நீ', 'நீங்கள் இருவர்', 'நீங்கள்'], n: ['நீ', 'நீங்கள் இருவர்', 'நீங்கள்'] },
    p: { m: ['அவன்', 'அவர்கள் இருவர்', 'அவர்கள்'], f: ['அவள்', 'அவர்கள் இருவர்', 'அவர்கள்'], n: ['அது', 'அவை இரண்டும்', 'அவை'] },
  },
}

export const MANGO_GLOSS: Record<Lang, [string, string, string]> = {
  en: ['the mango', 'two mangoes', 'mangoes'],
  te: ['మామిడి పండు', 'రెండు మామిడి పండ్లు', 'మామిడి పండ్లు'],
  kn: ['ಮಾವಿನ ಹಣ್ಣು', 'ಎರಡು ಮಾವಿನ ಹಣ್ಣುಗಳು', 'ಮಾವಿನ ಹಣ್ಣುಗಳು'],
  ta: ['மாம்பழம்', 'இரண்டு மாம்பழங்கள்', 'மாம்பழங்கள்'],
}

/** 0 I · 1 we · 2 you · 3 you all · 4 he · 5 she · 6 they · 7 it · 8 they (things) */
type Slot = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
function slotOf({ per, num, gen }: Sel): Slot {
  if (per === 'u') return num === 0 ? 0 : 1
  if (per === 'm') return num === 0 ? 2 : 3
  if (gen === 'n') return num === 0 ? 7 : 8
  return num > 0 ? 6 : gen === 'f' ? 5 : 4
}

type Stems = { past: string; past3s?: string; pres: string; fut: string; lot: [string, string, string]; vidhi: string; /** request to one person, familiar: తిను, ತಿನ್ನು, சாப்பிடு */ you: string }

const TE_PAST = ['ను', 'ం', 'వు', 'రు', 'డు', '', 'రు', '', 'యి']
const TE_PRES = ['ాను', 'ాం', 'ావు', 'ారు', 'ాడు', 'ుంది', 'ారు', 'ుంది', 'ాయి']
const KN_PAST = ['ೆ', 'ೆವು', 'ೆ', 'ಿರಿ', 'ನು', 'ಳು', 'ರು', '', 'ವು']
const KN_PRES = ['ೇನೆ', 'ೇವೆ', 'ೀಯೆ', 'ೀರಿ', 'ಾನೆ', 'ಾಳೆ', 'ಾರೆ', 'ದೆ', 'ವೆ']
const KN_FUT = ['ೆ', 'ೆವು', 'ೆ', 'ಿರಿ', 'ನು', 'ಳು', 'ರು', 'ುದು', 'ುವು']
const TA_END = ['ேன்', 'ோம்', 'ாய்', 'ீர்கள்', 'ான்', 'ாள்', 'ார்கள்']

const TE_VERBS: Record<StoryVerbKey, Stems> = {
  khad: { past: 'తిన్నా', past3s: 'తిన్నది', pres: 'తింట', fut: 'తింట', lot: ['తిందాం', 'తినండి', 'తిననీ'], vidhi: 'తినాలి', you: 'తిను' },
  stha: { past: 'నిలబడ్డా', past3s: 'నిలబడింది', pres: 'నిలబడత', fut: 'నిలబడత', lot: ['నిలబడదాం', 'నిలబడండి', 'నిలబడనీ'], vidhi: 'నిలబడాలి', you: 'నిలబడు' },
  pracch: { past: 'అడిగా', past3s: 'అడిగింది', pres: 'అడుగుత', fut: 'అడుగుత', lot: ['అడుగుదాం', 'అడగండి', 'అడగనీ'], vidhi: 'అడగాలి', you: 'అడుగు' },
  upavish: { past: 'కూర్చున్నా', past3s: 'కూర్చుంది', pres: 'కూర్చుంట', fut: 'కూర్చుంట', lot: ['కూర్చుందాం', 'కూర్చోండి', 'కూర్చోనీ'], vidhi: 'కూర్చోవాలి', you: 'కూర్చో' },
  has: { past: 'నవ్వా', past3s: 'నవ్వింది', pres: 'నవ్వుత', fut: 'నవ్వుత', lot: ['నవ్వుదాం', 'నవ్వండి', 'నవ్వనీ'], vidhi: 'నవ్వాలి', you: 'నవ్వు' },
  da: { past: 'ఇచ్చా', past3s: 'ఇచ్చింది', pres: 'ఇస్త', fut: 'ఇస్త', lot: ['ఇద్దాం', 'ఇవ్వండి', 'ఇవ్వనీ'], vidhi: 'ఇవ్వాలి', you: 'ఇవ్వు' },
  grah: { past: 'పట్టుకున్నా', past3s: 'పట్టుకుంది', pres: 'పట్టుకుంట', fut: 'పట్టుకుంట', lot: ['పట్టుకుందాం', 'పట్టుకోండి', 'పట్టుకోనీ'], vidhi: 'పట్టుకోవాలి', you: 'పట్టుకో' },
  vad: { past: 'మాట్లాడా', past3s: 'మాట్లాడింది', pres: 'మాట్లాడత', fut: 'మాట్లాడత', lot: ['మాట్లాడదాం', 'మాట్లాడండి', 'మాట్లాడనీ'], vidhi: 'మాట్లాడాలి', you: 'మాట్లాడు' },
  drish: { past: 'చూశా', past3s: 'చూసింది', pres: 'చూస్త', fut: 'చూస్త', lot: ['చూద్దాం', 'చూడండి', 'చూడనీ'], vidhi: 'చూడాలి', you: 'చూడు' },
  kship: { past: 'విసిరా', past3s: 'విసిరింది', pres: 'విసురుత', fut: 'విసురుత', lot: ['విసురుదాం', 'విసరండి', 'విసరనీ'], vidhi: 'విసరాలి', you: 'విసురు' },
  pat: { past: 'పడ్డా', past3s: 'పడింది', pres: 'పడత', fut: 'పడత', lot: ['పడదాం', 'పడండి', 'పడనీ'], vidhi: 'పడాలి', you: 'పడు' },
}

const KN_VERBS: Record<StoryVerbKey, Stems> = {
  khad: { past: 'ತಿಂದ', past3s: 'ತಿಂದಿತು', pres: 'ತಿನ್ನುತ್ತ', fut: 'ತಿನ್ನುವ', lot: ['ತಿನ್ನೋಣ', 'ತಿನ್ನಿ', 'ತಿನ್ನಲಿ'], vidhi: 'ತಿನ್ನಬೇಕು', you: 'ತಿನ್ನು' },
  stha: { past: 'ನಿಂತ', past3s: 'ನಿಂತಿತು', pres: 'ನಿಲ್ಲುತ್ತ', fut: 'ನಿಲ್ಲುವ', lot: ['ನಿಲ್ಲೋಣ', 'ನಿಲ್ಲಿ', 'ನಿಲ್ಲಲಿ'], vidhi: 'ನಿಲ್ಲಬೇಕು', you: 'ನಿಲ್ಲು' },
  pracch: { past: 'ಕೇಳಿದ', past3s: 'ಕೇಳಿತು', pres: 'ಕೇಳುತ್ತ', fut: 'ಕೇಳುವ', lot: ['ಕೇಳೋಣ', 'ಕೇಳಿ', 'ಕೇಳಲಿ'], vidhi: 'ಕೇಳಬೇಕು', you: 'ಕೇಳು' },
  upavish: { past: 'ಕುಳಿತ', past3s: 'ಕುಳಿತಿತು', pres: 'ಕೂರುತ್ತ', fut: 'ಕೂರುವ', lot: ['ಕೂರೋಣ', 'ಕೂರಿ', 'ಕೂರಲಿ'], vidhi: 'ಕೂರಬೇಕು', you: 'ಕೂರು' },
  has: { past: 'ನಕ್ಕ', past3s: 'ನಕ್ಕಿತು', pres: 'ನಗುತ್ತ', fut: 'ನಗುವ', lot: ['ನಗೋಣ', 'ನಗಿ', 'ನಗಲಿ'], vidhi: 'ನಗಬೇಕು', you: 'ನಗು' },
  da: { past: 'ಕೊಟ್ಟ', past3s: 'ಕೊಟ್ಟಿತು', pres: 'ಕೊಡುತ್ತ', fut: 'ಕೊಡುವ', lot: ['ಕೊಡೋಣ', 'ಕೊಡಿ', 'ಕೊಡಲಿ'], vidhi: 'ಕೊಡಬೇಕು', you: 'ಕೊಡು' },
  grah: { past: 'ಹಿಡಿದ', past3s: 'ಹಿಡಿಯಿತು', pres: 'ಹಿಡಿಯುತ್ತ', fut: 'ಹಿಡಿಯುವ', lot: ['ಹಿಡಿಯೋಣ', 'ಹಿಡಿಯಿರಿ', 'ಹಿಡಿಯಲಿ'], vidhi: 'ಹಿಡಿಯಬೇಕು', you: 'ಹಿಡಿ' },
  vad: { past: 'ಮಾತಾಡಿದ', past3s: 'ಮಾತಾಡಿತು', pres: 'ಮಾತಾಡುತ್ತ', fut: 'ಮಾತಾಡುವ', lot: ['ಮಾತಾಡೋಣ', 'ಮಾತಾಡಿ', 'ಮಾತಾಡಲಿ'], vidhi: 'ಮಾತಾಡಬೇಕು', you: 'ಮಾತಾಡು' },
  drish: { past: 'ನೋಡಿದ', past3s: 'ನೋಡಿತು', pres: 'ನೋಡುತ್ತ', fut: 'ನೋಡುವ', lot: ['ನೋಡೋಣ', 'ನೋಡಿ', 'ನೋಡಲಿ'], vidhi: 'ನೋಡಬೇಕು', you: 'ನೋಡು' },
  kship: { past: 'ಎಸೆದ', past3s: 'ಎಸೆಯಿತು', pres: 'ಎಸೆಯುತ್ತ', fut: 'ಎಸೆಯುವ', lot: ['ಎಸೆಯೋಣ', 'ಎಸೆಯಿರಿ', 'ಎಸೆಯಲಿ'], vidhi: 'ಎಸೆಯಬೇಕು', you: 'ಎಸೆ' },
  pat: { past: 'ಬಿದ್ದ', past3s: 'ಬಿತ್ತು', pres: 'ಬೀಳುತ್ತ', fut: 'ಬೀಳುವ', lot: ['ಬೀಳೋಣ', 'ಬೀಳಿ', 'ಬೀಳಲಿ'], vidhi: 'ಬೀಳಬೇಕು', you: 'ಬೀಳು' },
}

const TA_VERBS: Record<StoryVerbKey, Stems> = {
  khad: { past: 'சாப்பிட்ட', pres: 'சாப்பிடுகிற', fut: 'சாப்பிடுவ', lot: ['சாப்பிடுவோம்', 'சாப்பிடுங்கள்', 'சாப்பிடட்டும்'], vidhi: 'சாப்பிட வேண்டும்', you: 'சாப்பிடு' },
  stha: { past: 'நின்ற', pres: 'நிற்கிற', fut: 'நிற்ப', lot: ['நிற்போம்', 'நில்லுங்கள்', 'நிற்கட்டும்'], vidhi: 'நிற்க வேண்டும்', you: 'நில்' },
  pracch: { past: 'கேட்ட', pres: 'கேட்கிற', fut: 'கேட்ப', lot: ['கேட்போம்', 'கேளுங்கள்', 'கேட்கட்டும்'], vidhi: 'கேட்க வேண்டும்', you: 'கேள்' },
  upavish: { past: 'அமர்ந்த', pres: 'அமர்கிற', fut: 'அமர்வ', lot: ['அமர்வோம்', 'அமருங்கள்', 'அமரட்டும்'], vidhi: 'அமர வேண்டும்', you: 'அமர்' },
  has: { past: 'சிரித்த', pres: 'சிரிக்கிற', fut: 'சிரிப்ப', lot: ['சிரிப்போம்', 'சிரியுங்கள்', 'சிரிக்கட்டும்'], vidhi: 'சிரிக்க வேண்டும்', you: 'சிரி' },
  da: { past: 'கொடுத்த', pres: 'கொடுக்கிற', fut: 'கொடுப்ப', lot: ['கொடுப்போம்', 'கொடுங்கள்', 'கொடுக்கட்டும்'], vidhi: 'கொடுக்க வேண்டும்', you: 'கொடு' },
  grah: { past: 'பிடித்த', pres: 'பிடிக்கிற', fut: 'பிடிப்ப', lot: ['பிடிப்போம்', 'பிடியுங்கள்', 'பிடிக்கட்டும்'], vidhi: 'பிடிக்க வேண்டும்', you: 'பிடி' },
  vad: { past: 'பேசின', pres: 'பேசுகிற', fut: 'பேசுவ', lot: ['பேசுவோம்', 'பேசுங்கள்', 'பேசட்டும்'], vidhi: 'பேச வேண்டும்', you: 'பேசு' },
  drish: { past: 'பார்த்த', pres: 'பார்க்கிற', fut: 'பார்ப்ப', lot: ['பார்ப்போம்', 'பாருங்கள்', 'பார்க்கட்டும்'], vidhi: 'பார்க்க வேண்டும்', you: 'பார்' },
  kship: { past: 'வீசின', pres: 'வீசுகிற', fut: 'வீசுவ', lot: ['வீசுவோம்', 'வீசுங்கள்', 'வீசட்டும்'], vidhi: 'வீச வேண்டும்', you: 'வீசு' },
  pat: { past: 'விழுந்த', pres: 'விழுகிற', fut: 'விழுவ', lot: ['விழுவோம்', 'விழுங்கள்', 'விழட்டும்'], vidhi: 'விழ வேண்டும்', you: 'விழு' },
}

const INF: Record<IndicLang, Record<StoryVerbKey, string>> = {
  te: {
    khad: 'తిన', stha: 'నిలబడ', pracch: 'అడగ', upavish: 'కూర్చో', has: 'నవ్వ',
    da: 'ఇవ్వ', grah: 'పట్టుకో', vad: 'మాట్లాడ', drish: 'చూడ', kship: 'విసర', pat: 'పడ',
  },
  kn: {
    khad: 'ತಿನ್ನ', stha: 'ನಿಲ್ಲ', pracch: 'ಕೇಳ', upavish: 'ಕೂರ', has: 'ನಗ',
    da: 'ಕೊಡ', grah: 'ಹಿಡಿಯ', vad: 'ಮಾತಾಡ', drish: 'ನೋಡ', kship: 'ಎಸೆಯ', pat: 'ಬೀಳ',
  },
  ta: {
    khad: 'சாப்பிட', stha: 'நிற்க', pracch: 'கேட்க', upavish: 'அமர', has: 'சிரிக்க',
    da: 'கொடுக்க', grah: 'பிடிக்க', vad: 'பேச', drish: 'பார்க்க', kship: 'வீச', pat: 'விழ',
  },
}

/** Telugu only: adverb (తింటూ), past relative (తిన్న), "having …" (తిని), verbal noun (తినడం), habitual relative (తినే). */
const TE_NONFINITE: Record<StoryVerbKey, { adv: string; prt: string; ger: string; noun: string; hab: string }> = {
  khad: { adv: 'తింటూ', prt: 'తిన్న', ger: 'తిని', noun: 'తినడం', hab: 'తినే' },
  stha: { adv: 'నిలబడుతూ', prt: 'నిలబడిన', ger: 'నిలబడి', noun: 'నిలబడడం', hab: 'నిలబడే' },
  pracch: { adv: 'అడుగుతూ', prt: 'అడిగిన', ger: 'అడిగి', noun: 'అడగడం', hab: 'అడిగే' },
  upavish: { adv: 'కూర్చుంటూ', prt: 'కూర్చున్న', ger: 'కూర్చుని', noun: 'కూర్చోవడం', hab: 'కూర్చునే' },
  has: { adv: 'నవ్వుతూ', prt: 'నవ్విన', ger: 'నవ్వి', noun: 'నవ్వడం', hab: 'నవ్వే' },
  da: { adv: 'ఇస్తూ', prt: 'ఇచ్చిన', ger: 'ఇచ్చి', noun: 'ఇవ్వడం', hab: 'ఇచ్చే' },
  grah: { adv: 'పట్టుకుంటూ', prt: 'పట్టుకున్న', ger: 'పట్టుకుని', noun: 'పట్టుకోవడం', hab: 'పట్టుకునే' },
  vad: { adv: 'మాట్లాడుతూ', prt: 'మాట్లాడిన', ger: 'మాట్లాడి', noun: 'మాట్లాడడం', hab: 'మాట్లాడే' },
  drish: { adv: 'చూస్తూ', prt: 'చూసిన', ger: 'చూసి', noun: 'చూడడం', hab: 'చూసే' },
  kship: { adv: 'విసురుతూ', prt: 'విసిరిన', ger: 'విసిరి', noun: 'విసరడం', hab: 'విసిరే' },
  pat: { adv: 'పడుతూ', prt: 'పడిన', ger: 'పడి', noun: 'పడడం', hab: 'పడే' },
}
const KN_GER: Record<StoryVerbKey, string> = {
  khad: 'ತಿಂದು', stha: 'ನಿಂತು', pracch: 'ಕೇಳಿ', upavish: 'ಕುಳಿತು', has: 'ನಕ್ಕು', da: 'ಕೊಟ್ಟು',
  grah: 'ಹಿಡಿದು', vad: 'ಮಾತಾಡಿ', drish: 'ನೋಡಿ', kship: 'ಎಸೆದು', pat: 'ಬಿದ್ದು',
}

// "do / make do", "be done" (added to the infinitive stem) and "be able", conjugated like any other verb
const DO: Record<IndicLang, Stems> = {
  te: { past: 'చేశా', past3s: 'చేసింది', pres: 'చేస్త', fut: 'చేస్త', lot: ['చేద్దాం', 'చేయండి', 'చేయనీ'], vidhi: 'చేయాలి', you: 'చేయి' },
  kn: { past: 'ಮಾಡಿದ', past3s: 'ಮಾಡಿತು', pres: 'ಮಾಡುತ್ತ', fut: 'ಮಾಡುವ', lot: ['ಮಾಡೋಣ', 'ಮಾಡಿ', 'ಮಾಡಲಿ'], vidhi: 'ಮಾಡಬೇಕು', you: 'ಮಾಡು' },
  ta: { past: 'வைத்த', pres: 'வைக்கிற', fut: 'வைப்ப', lot: ['வைப்போம்', 'வையுங்கள்', 'வைக்கட்டும்'], vidhi: 'வைக்க வேண்டும்', you: 'வை' },
}
const SHOW: Record<IndicLang, Stems> = {
  te: { past: 'చూపించా', past3s: 'చూపించింది', pres: 'చూపిస్త', fut: 'చూపిస్త', lot: ['చూపిద్దాం', 'చూపించండి', 'చూపించనీ'], vidhi: 'చూపించాలి', you: 'చూపించు' },
  kn: { past: 'ತೋರಿಸಿದ', past3s: 'ತೋರಿಸಿತು', pres: 'ತೋರಿಸುತ್ತ', fut: 'ತೋರಿಸುವ', lot: ['ತೋರಿಸೋಣ', 'ತೋರಿಸಿ', 'ತೋರಿಸಲಿ'], vidhi: 'ತೋರಿಸಬೇಕು', you: 'ತೋರಿಸು' },
  ta: { past: 'காட்டின', pres: 'காட்டுகிற', fut: 'காட்டுவ', lot: ['காட்டுவோம்', 'காட்டுங்கள்', 'காட்டட்டும்'], vidhi: 'காட்ட வேண்டும்', you: 'காட்டு' },
}
const DO_INF: Record<IndicLang, string> = { te: 'చేయ', kn: 'ಮಾಡ', ta: 'வைக்க' }
const passiveStems = (lang: IndicLang, inf: string): Stems =>
  lang === 'te'
    ? { past: `${inf}బడ్డా`, past3s: `${inf}బడింది`, pres: `${inf}బడత`, fut: `${inf}బడత`, lot: [`${inf}బడనీ`, `${inf}బడండి`, `${inf}బడనీ`], vidhi: `${inf}బడాలి`, you: `${inf}బడు` }
    : lang === 'kn'
      ? { past: `${inf}ಲ್ಪಟ್ಟ`, past3s: `${inf}ಲ್ಪಟ್ಟಿತು`, pres: `${inf}ಲ್ಪಡುತ್ತ`, fut: `${inf}ಲ್ಪಡುವ`, lot: [`${inf}ಲ್ಪಡಲಿ`, `${inf}ಲ್ಪಡಿ`, `${inf}ಲ್ಪಡಲಿ`], vidhi: `${inf}ಲ್ಪಡಬೇಕು`, you: `${inf}ಲ್ಪಡು` }
      : { past: `${inf}ப்பட்ட`, pres: `${inf}ப்படுகிற`, fut: `${inf}ப்படுவ`, lot: [`${inf}ப்படட்டும்`, `${inf}ப்படுங்கள்`, `${inf}ப்படட்டும்`], vidhi: `${inf}ப்பட வேண்டும்`, you: `${inf}ப்படு` }

function conjugate(lang: IndicLang, v: Stems, slot: Slot, when: StoryWhen): string {
  // "let's" is only for we; "let me" uses the same form as "let him"; one "you" is familiar, as in the pronoun
  if (when === 'lot') return slot === 1 ? v.lot[0] : slot === 2 ? v.you : slot === 3 ? v.lot[1] : v.lot[2]
  if (when === 'vidhi') return v.vidhi
  if (lang === 'te') {
    if (when === 'lan') return slot === 5 || slot === 7 ? v.past3s! : v.past + TE_PAST[slot]
    // -ు- returns before -ంది: నిలబడతాను, but నిలబడుతుంది
    const stem = when === 'lrt' ? v.fut : v.pres
    return (slot === 5 || slot === 7 ? stem.replace(/డత$/, 'డుత') : stem) + TE_PRES[slot]
  }
  if (lang === 'kn') {
    if (when === 'lan') return slot === 7 ? v.past3s! : v.past + KN_PAST[slot]
    return when === 'lrt' ? v.fut + KN_FUT[slot] : v.pres + KN_PRES[slot]
  }
  if (slot < 7) return (when === 'lan' ? v.past : when === 'lrt' ? v.fut : v.pres) + TA_END[slot]
  if (when === 'lrt') return `${v.lot[2].replace(/ட்டும்$/, '')}ும்` // சாப்பிட + உம்
  if (when === 'lan') return slot === 7 ? (v.past.endsWith('ின') ? v.past.replace(/ின$/, 'ியது') : `${v.past}து`) : v.past.endsWith('ின') ? v.past : `${v.past}ன`
  return slot === 7 ? `${v.pres}து` : v.pres.replace(/கிற$/, 'கின்றன')
}
const VERBS: Record<IndicLang, Record<StoryVerbKey, Stems>> = { te: TE_VERBS, kn: KN_VERBS, ta: TA_VERBS }
export const conjugateIndicVerb = (lang: IndicLang, verbKey: StoryVerbKey, sel: Sel, when: StoryWhen) => conjugate(lang, VERBS[lang][verbKey], slotOf(sel), when)

// Non-finite forms, one line each: participle before a noun, adverb, purpose …
type Nonfinite = { doing: string; about: string; did: string; having: string; to: string; noun: string; while: string; makeTo: string }
function nonfinite(lang: IndicLang, k: StoryVerbKey): Nonfinite {
  const v = VERBS[lang][k], inf = INF[lang][k]
  if (lang === 'te') {
    const t = TE_NONFINITE[k]
    return { doing: t.adv.replace(/ూ$/, 'ున్న'), about: `${inf}బోయే`, did: t.prt, having: t.ger, to: t.noun.replace(/ం$/, 'ానికి'), noun: t.noun, while: t.adv, makeTo: `${t.hab}లా` }
  }
  if (lang === 'kn') {
    return { doing: `${v.pres}ಿರುವ`, about: `${inf}ಲಿರುವ`, did: v.past, having: KN_GER[k], to: `${inf}ಲು`, noun: `${v.fut}ುದು`, while: `${v.pres}ಾ`, makeTo: `${v.fut}ಂತೆ` }
  }
  const having = v.past.endsWith('ின') ? v.past.replace(/ின$/, 'ி') : `${v.past}ு`
  return {
    doing: v.pres, about: `${inf}ப்போகிற`, did: v.past.replace(/ின$/, 'ிய'), having, to: `${v.fut}தற்கு`, noun: `${v.fut}து`,
    while: `${having}${/(ந்து|ன்று)$/.test(having) ? '' : 'க்'}கொண்டே`, makeTo: inf,
  }
}

/** Tamil doubles a following க ச த ப after the object endings -ஐ and -க்கு: மாம்பழத்தைச் சாப்பிட்டேன். */
export function taJoin(words: string[]): string {
  return words.filter(Boolean).reduce((out, w) => (/(ை|க்கு)$/.test(out) && /^[கசதப]/.test(w) ? `${out}${w[0]}் ${w}` : out ? `${out} ${w}` : w), '')
}
const line = (lang: IndicLang, ...words: string[]) => (lang === 'ta' ? taJoin(words) : words.filter(Boolean).join(' '))

// ---------- people and things in a case ----------
type Kase = 'nom' | 'acc' | 'dat' | 'ins'
const FORMS: Record<IndicLang, Record<Exclude<Kase, 'nom'>, string[]>> = {
  te: {
    acc: ['నన్ను', 'మమ్మల్ని', 'నిన్ను', 'మిమ్మల్ని', 'అతన్ని', 'ఆమెను', 'వారిని', 'దాన్ని', 'వాటిని'],
    dat: ['నాకు', 'మాకు', 'నీకు', 'మీకు', 'అతనికి', 'ఆమెకు', 'వారికి', 'దానికి', 'వాటికి'],
    ins: ['నా చేత', 'మా చేత', 'నీ చేత', 'మీ చేత', 'అతని చేత', 'ఆమె చేత', 'వారి చేత', 'దాని చేత', 'వాటి చేత'],
  },
  kn: {
    acc: ['ನನ್ನನ್ನು', 'ನಮ್ಮನ್ನು', 'ನಿನ್ನನ್ನು', 'ನಿಮ್ಮನ್ನು', 'ಅವನನ್ನು', 'ಅವಳನ್ನು', 'ಅವರನ್ನು', 'ಅದನ್ನು', 'ಅವುಗಳನ್ನು'],
    dat: ['ನನಗೆ', 'ನಮಗೆ', 'ನಿನಗೆ', 'ನಿಮಗೆ', 'ಅವನಿಗೆ', 'ಅವಳಿಗೆ', 'ಅವರಿಗೆ', 'ಅದಕ್ಕೆ', 'ಅವುಗಳಿಗೆ'],
    ins: ['ನನ್ನಿಂದ', 'ನಮ್ಮಿಂದ', 'ನಿನ್ನಿಂದ', 'ನಿಮ್ಮಿಂದ', 'ಅವನಿಂದ', 'ಅವಳಿಂದ', 'ಅವರಿಂದ', 'ಅದರಿಂದ', 'ಅವುಗಳಿಂದ'],
  },
  ta: {
    acc: ['என்னை', 'நம்மை', 'உன்னை', 'உங்களை', 'அவனை', 'அவளை', 'அவர்களை', 'அதை', 'அவற்றை'],
    dat: ['எனக்கு', 'நமக்கு', 'உனக்கு', 'உங்களுக்கு', 'அவனுக்கு', 'அவளுக்கு', 'அவர்களுக்கு', 'அதற்கு', 'அவற்றுக்கு'],
    ins: ['என்னால்', 'நம்மால்', 'உன்னால்', 'உங்களால்', 'அவனால்', 'அவளால்', 'அவர்களால்', 'அதனால்', 'அவற்றால்'],
  },
}
/** "By the two of us / you / them / those": the dual is said, not dropped. */
const DUAL: Record<IndicLang, Record<'ins' | 'dat', [string, string, string, string]>> = {
  te: { ins: ['మా ఇద్దరి చేత', 'మీ ఇద్దరి చేత', 'వారిద్దరి చేత', 'ఆ రెండింటి చేత'], dat: ['మా ఇద్దరికి', 'మీ ఇద్దరికి', 'వారిద్దరికి', 'ఆ రెండింటికి'] },
  kn: { ins: ['ನಮ್ಮಿಬ್ಬರಿಂದ', 'ನಿಮ್ಮಿಬ್ಬರಿಂದ', 'ಅವರಿಬ್ಬರಿಂದ', 'ಅವೆರಡರಿಂದ'], dat: ['ನಮ್ಮಿಬ್ಬರಿಗೆ', 'ನಿಮ್ಮಿಬ್ಬರಿಗೆ', 'ಅವರಿಬ್ಬರಿಗೆ', 'ಅವೆರಡಕ್ಕೆ'] },
  ta: { ins: ['நம் இருவரால்', 'உங்கள் இருவரால்', 'அவர்கள் இருவரால்', 'அவை இரண்டால்'], dat: ['நம் இருவருக்கு', 'உங்கள் இருவருக்கு', 'அவர்கள் இருவருக்கு', 'அவை இரண்டுக்கு'] },
}
function person(lang: IndicLang, sel: Sel, k: Kase): string {
  if (k === 'nom') return PRONOUN_GLOSS[lang][sel.per][sel.gen][sel.num]
  if (sel.num === 1 && k !== 'acc') return DUAL[lang][k][sel.per === 'u' ? 0 : sel.per === 'm' ? 1 : sel.gen === 'n' ? 3 : 2]
  return FORMS[lang][k][slotOf(sel)]
}
const THING: Record<IndicLang, Record<'mango' | 'seed', { nom: string; acc: string }>> = {
  te: { mango: { nom: 'మామిడి పండు', acc: 'మామిడి పండును' }, seed: { nom: 'విత్తనం', acc: 'విత్తనాన్ని' } },
  kn: { mango: { nom: 'ಮಾವಿನ ಹಣ್ಣು', acc: 'ಮಾವಿನ ಹಣ್ಣನ್ನು' }, seed: { nom: 'ಬೀಜ', acc: 'ಬೀಜವನ್ನು' } },
  ta: { mango: { nom: 'மாம்பழம்', acc: 'மாம்பழத்தை' }, seed: { nom: 'விதை', acc: 'விதையை' } },
}
const other = ({ per, gen }: Sel): Sel => ({ per: per === 'u' ? 'm' : per === 'm' ? 'u' : 'p', num: 0, gen: per === 'p' && gen !== 'f' ? 'f' : 'm' })

/** The scene's object (and recipient) in this language, and the slot a passive verb agrees with. */
function args(lang: IndicLang, k: StoryVerbKey, sel: Sel): { rec: string; acc: string; nom: string; slot: Slot } {
  const o = other(sel)
  if (k === 'drish' || k === 'pracch') return { rec: '', acc: person(lang, o, 'acc'), nom: person(lang, o, 'nom'), slot: slotOf(o) }
  if (!VERB_SPECS[k].transitive) return { rec: '', acc: '', nom: '', slot: 7 }
  const t = THING[lang][k === 'kship' ? 'seed' : 'mango']
  // with "give" the mango follows the person and stays unmarked
  return k === 'da' ? { rec: person(lang, o, 'dat'), acc: t.nom, nom: t.nom, slot: 7 } : { rec: '', acc: t.acc, nom: t.nom, slot: 7 }
}

const HEAD_TWO: Record<IndicLang, string> = { te: 'ఇద్దరు', kn: 'ಇಬ್ಬರು', ta: 'இருவர்' }
/** The one who does it: తినేవాడు, ತಿನ್ನುವವಳು, சாப்பிடுபவன் … */
function doer(lang: IndicLang, k: StoryVerbKey, sel: Sel): string {
  const v = VERBS[lang][k], s = slotOf(sel)
  if (lang === 'te') {
    const h = TE_NONFINITE[k].hab
    return s === 4 ? `${h}వాడు` : s === 5 ? `${h} ఆమె` : s === 7 ? `${h}ది` : s === 8 ? `${h}వి` : sel.num === 1 ? `${h} ${HEAD_TWO.te}` : `${h}వారు`
  }
  if (lang === 'kn') return s === 4 ? `${v.fut}ವನು` : s === 5 ? `${v.fut}ವಳು` : s === 7 ? `${v.fut}ುದು` : s === 8 ? `${v.fut}ುವು` : sel.num === 1 ? `${v.fut} ${HEAD_TWO.kn}` : `${v.fut}ವರು`
  const b = v.fut.replace(/வ$/, 'ப')
  return s === 4 ? `${b}வன்` : s === 5 ? `${b}வள்` : s === 7 ? `${v.fut}து` : s === 8 ? `${b}வை` : sel.num === 1 ? `${b}வர்கள் ${HEAD_TWO.ta}` : `${b}வர்கள்`
}

const ADVERB: Record<IndicLang, { again: string; surely: string }> = {
  te: { again: 'మళ్ళీ మళ్ళీ', surely: 'తప్పనిసరిగా' },
  kn: { again: 'ಮತ್ತೆ ಮತ್ತೆ', surely: 'ಖಂಡಿತ' },
  ta: { again: 'மீண்டும் மீண்டும்', surely: 'கட்டாயம்' },
}
/** తవ్యత్ "must", అనీయర్ "should", యత్ "is to be": one verb, three strengths. */
function obligation(lang: IndicLang, k: KrdantaKey, inf: string, vidhi: string): string {
  if (k === 'must-do' || k === 'should-do') return vidhi
  return lang === 'te' ? `${inf}వలసి ఉంది` : lang === 'kn' ? `${inf}ಬೇಕಾಗಿದೆ` : `${inf} வேண்டியுள்ளது`
}

function nonfiniteGloss(lang: IndicLang, k: StoryVerbKey, sel: Sel, conv: ConvModeSelection): string {
  const a = args(lang, k, sel), f = nonfinite(lang, k), inf = INF[lang][k], pas = passiveStems(lang, inf)
  const pasInf = lang === 'te' ? `${inf}బడ` : lang === 'kn' ? `${inf}ಲ್ಪಡ` : `${inf}ப்பட`
  const head = k === 'pat' ? MANGO_GLOSS[lang][sel.num] : person(lang, sel, 'nom')
  switch (conv.krdanta!) {
    case 'doing': return line(lang, a.rec, a.acc, f.doing, head)
    case 'going-to-do': return line(lang, a.rec, a.acc, f.about, head)
    case 'being-done': return line(lang, lang === 'te' ? `${inf}బడుతున్న` : lang === 'kn' ? `${pas.pres}ಿರುವ` : pas.pres, a.nom)
    case 'done': return k === 'vad' ? { te: 'చెప్పినది', kn: 'ಹೇಳಿದ್ದು', ta: 'சொன்னது' }[lang] : a.nom ? line(lang, lang === 'te' ? `${inf}బడిన` : pas.past, a.nom) : line(lang, f.did, head)
    case 'has-done': return line(lang, head, a.rec, a.acc, conjugate(lang, VERBS[lang][k], k === 'pat' ? (sel.num ? 8 : 7) : slotOf(sel), 'lan'))
    case 'having-done': return line(lang, a.rec, a.acc, f.having)
    case 'to-do': return line(lang, a.rec, a.acc, f.to)
    case 'must-do':
    case 'should-do':
    case 'to-be-done':
      return a.nom ? line(lang, a.rec, a.nom, obligation(lang, conv.krdanta!, pasInf, pas.vidhi)) : obligation(lang, conv.krdanta!, inf, VERBS[lang][k].vidhi)
    case 'doer': return line(lang, a.rec, a.acc, doer(lang, k, sel))
    case 'act-of-doing': {
      const who: Record<string, Sel> = { me: { per: 'u', num: 0, gen: 'm' }, you: { per: 'm', num: 0, gen: 'm' }, him: { per: 'p', num: 0, gen: 'm' }, her: { per: 'p', num: 0, gen: 'f' }, us: { per: 'u', num: 2, gen: 'm' } }
      const agent = k === 'pat' ? head : conv.lyutAgent && conv.lyutAgent !== 'none' ? person(lang, who[conv.lyutAgent], 'nom') : ''
      return line(lang, agent, a.rec, a.acc, f.noun)
    }
  }
}

/** "Can": Telugu గలను; Kannada ಬಲ್ಲೆ in the present, "is possible for me" elsewhere; Tamil always "possible by me". */
function canGloss(lang: IndicLang, k: StoryVerbKey, sel: Sel, when: StoryWhen): string {
  const a = args(lang, k, sel), inf = INF[lang][k], s = slotOf(sel), who = person(lang, sel, 'nom')
  if (lang === 'te') {
    const able: Stems = { past: 'గలిగా', past3s: 'గలిగింది', pres: '', fut: 'గలుగుత', lot: ['గలుగుదాం', 'గలగండి', 'గలగనీ'], vidhi: 'గలగాలి', you: 'గలుగు' }
    return line(lang, who, a.rec, a.acc, inf + (when === 'lat' ? ['గలను', 'గలం', 'గలవు', 'గలరు', 'గలడు', 'గలదు', 'గలరు', 'గలదు', 'గలవు'][s] : conjugate(lang, able, s, when)))
  }
  if (lang === 'kn') {
    if (when === 'lat') return line(lang, who, a.rec, a.acc, inf + ['ಬಲ್ಲೆ', 'ಬಲ್ಲೆವು', 'ಬಲ್ಲೆ', 'ಬಲ್ಲಿರಿ', 'ಬಲ್ಲನು', 'ಬಲ್ಲಳು', 'ಬಲ್ಲರು', 'ಬಲ್ಲದು', 'ಬಲ್ಲವು'][s])
    return line(lang, person(lang, sel, 'dat'), a.rec, a.acc, `${inf}ಲು`, { lan: 'ಸಾಧ್ಯವಾಯಿತು', lrt: 'ಸಾಧ್ಯವಾಗುತ್ತದೆ', lot: 'ಸಾಧ್ಯವಾಗಲಿ', vidhi: 'ಸಾಧ್ಯವಾಗಬೇಕು' }[when])
  }
  return line(lang, person(lang, sel, 'ins'), a.rec, a.acc, inf, { lat: 'முடிகிறது', lan: 'முடிந்தது', lrt: 'முடியும்', lot: 'முடியட்டும்', vidhi: 'முடிய வேண்டும்' }[when])
}
function wantStems(lang: IndicLang, k: StoryVerbKey): Stems {
  if (lang === 'te') {
    const b = `${TE_VERBS[k].vidhi.slice(0, -1)}ను` // తినాలి → తినాలను-
    return { past: `${b}కున్నా`, past3s: `${b}కుంది`, pres: `${b}కుంట`, fut: `${b}కుంట`, lot: [`${b}కుందాం`, `${b}కోండి`, `${b}కోనీ`], vidhi: `${b}కోవాలి`, you: `${b}కో` }
  }
  const to = `${INF[lang][k]}${lang === 'kn' ? 'ಲು' : ''}`
  return lang === 'kn'
    ? { past: `${to} ಬಯಸಿದ`, past3s: `${to} ಬಯಸಿತು`, pres: `${to} ಬಯಸುತ್ತ`, fut: `${to} ಬಯಸುವ`, lot: [`${to} ಬಯಸೋಣ`, `${to} ಬಯಸಿ`, `${to} ಬಯಸಲಿ`], vidhi: `${to} ಬಯಸಬೇಕು`, you: `${to} ಬಯಸು` }
    : { past: `${to} விரும்பின`, pres: `${to} விரும்புகிற`, fut: `${to} விரும்புவ`, lot: [`${to} விரும்புவோம்`, `${to} விரும்புங்கள்`, `${to} விரும்பட்டும்`], vidhi: `${to} விரும்ப வேண்டும்`, you: `${to} விரும்பு` }
}

export function indicStoryGloss(lang: IndicLang, k: StoryVerbKey, sel: Sel, when: StoryWhen, conv?: ConvModeSelection): string {
  if (conv?.krdanta) return nonfiniteGloss(lang, k, sel, conv)
  const a = args(lang, k, sel), f = nonfinite(lang, k)
  const mango = k === 'pat', who = mango ? MANGO_GLOSS[lang][sel.num] : person(lang, sel, 'nom')
  const slot: Slot = mango ? (sel.num ? 8 : 7) : slotOf(sel)
  if (conv?.expr === 'can') return canGloss(lang, k, sel, when)
  if (conv?.expr === 'wants') return line(lang, who, a.rec, a.acc, conjugate(lang, wantStems(lang, k), slot, when))
  const scene = viewingScene(k, conv)
  if (scene) {
    const target = person(lang, { per: 'p', gen: viewedGender(sel), num: 0 }, 'acc')
    const modifier = scene === 'after'
      ? { te: 'చూసిన తర్వాత', kn: 'ನೋಡಿದ ನಂತರ', ta: 'பார்த்த பிறகு' }[lang]
      : { te: 'చూస్తూ', kn: 'ನೋಡುತ್ತಾ', ta: 'பார்த்துக்கொண்டே' }[lang]
    return line(lang, who, target, modifier, conjugate(lang, VERBS[lang].has, slot, 'lat'))
  }
  if (conv?.expr === 'while') {
    const main = mango
      ? { te: ['కనిపిస్తుంది', 'కనిపిస్తాయి'], kn: ['ಕಾಣಿಸುತ್ತದೆ', 'ಕಾಣಿಸುತ್ತವೆ'], ta: ['தெரிகிறது', 'தெரிகின்றன'] }[lang][sel.num ? 1 : 0]
      : conjugate(lang, VERBS[lang][k === 'has' ? 'vad' : 'has'], slot, 'lat')
    return line(lang, who, a.rec, a.acc, f.while, main)
  }
  const again = conv?.expr === 'repeatedly' ? ADVERB[lang].again : ''
  const { personalCausee, questioned, passiveGloss } = finiteRoles(k, conv)
  if (personalCausee) {
    const viewer = person(lang, other(sel), 'dat')
    if (conv?.voice === 'karmani' && conv.lyutAgent === 'none') {
      const show = { te: 'చూపించ', kn: 'ತೋರಿಸ', ta: 'காட்ட' }[lang]
      return line(lang, viewer, THING[lang].mango.nom, conjugate(lang, passiveStems(lang, show), 7, when))
    }
    return line(lang, who, viewer, THING[lang].mango.acc, conjugate(lang, SHOW[lang], slot, when))
  }
  if (questioned) {
    const question = { kn: 'ಒಂದು ಪ್ರಶ್ನೆ', te: 'ఒక ప్రశ్న', ta: 'ஒரு கேள்வி' }[lang]
    const addressee = lang === 'te' ? a.acc : person(lang, other(sel), 'dat')
    if (passiveGloss) {
      const request = { kn: 'ಒಬ್ಬರ ಕೋರಿಕೆಯ ಮೇರೆಗೆ', te: 'ఒకరి కోరిక మేరకు', ta: 'ஒருவரின் வேண்டுகோளின்படி' }[lang]
      return line(lang, request, addressee, question, conjugate(lang, passiveStems(lang, INF[lang].pracch), 7, when))
    }
    const asker = { kn: 'ಬೇರೊಬ್ಬರು', te: 'మరొకరు', ta: 'வேறொருவரை' }[lang]
    return line(lang, who, asker, addressee, question, f.makeTo, conjugate(lang, DO[lang], slot, when))
  }
  if (conv && passiveGloss) {
    const agent = conv.voice === 'karmani' && conv.lyutAgent === 'none' ? '' : person(lang, sel, 'ins')
    const pas = passiveStems(lang, INF[lang][k])
    if (conv.family === 'nic') {
      // A personal causee performs the action. An inanimate patient undergoes it.
      const made = conjugate(lang, passiveStems(lang, DO_INF[lang]), a.slot, when)
      const link = lang === 'te' ? `${INF.te[k]}బడేలా` : lang === 'kn' ? `${pas.fut}ಂತೆ` : `${INF.ta[k]}ப்பட`
      return line(lang, agent, a.rec, a.nom, link, made)
    }
    return line(lang, agent, a.rec, a.nom, again, conjugate(lang, pas, a.slot, when))
  }
  if (conv?.family === 'nic') return line(lang, who, a.rec, a.acc, f.makeTo, conjugate(lang, DO[lang], slot, when))
  return line(lang, who, a.rec, a.acc, again, conjugate(lang, VERBS[lang][k], slot, when))
}

const PRAISE: Record<IndicLang, Stems> = {
  te: { past: 'మెచ్చుకున్నా', past3s: 'మెచ్చుకుంది', pres: 'మెచ్చుకుంట', fut: 'మెచ్చుకుంట', lot: ['మెచ్చుకుందాం', 'మెచ్చుకోండి', 'మెచ్చుకోనీ'], vidhi: 'మెచ్చుకోవాలి', you: 'మెచ్చుకో' },
  kn: { past: 'ಹೊಗಳಿದ', past3s: 'ಹೊಗಳಿತು', pres: 'ಹೊಗಳುತ್ತ', fut: 'ಹೊಗಳುವ', lot: ['ಹೊಗಳೋಣ', 'ಹೊಗಳಿ', 'ಹೊಗಳಲಿ'], vidhi: 'ಹೊಗಳಬೇಕು', you: 'ಹೊಗಳು' },
  ta: { past: 'பாராட்டின', pres: 'பாராட்டுகிற', fut: 'பாராட்டுவ', lot: ['பாராட்டுவோம்', 'பாராட்டுங்கள்', 'பாராட்டட்டும்'], vidhi: 'பாராட்ட வேண்டும்', you: 'பாராட்டு' },
}
export const indicPraiseGloss = (lang: IndicLang, sel: Sel, when: StoryWhen) =>
  line(lang, person(lang, sel, 'nom'), person(lang, other(sel), 'acc'), conjugate(lang, PRAISE[lang], slotOf(sel), when))

// ---------- "is / was / will be" + adjective ----------
type AdjKey = 'happy' | 'calm' | 'joyful' | 'ripe' | 'sweet' | 'full'
const ADJ: Record<IndicLang, Record<Exclude<AdjKey, 'ripe'>, string>> = {
  te: { happy: 'సంతోషంగా', calm: 'శాంతంగా', joyful: 'ఆనందంగా', full: 'తృప్తిగా', sweet: 'తియ్యగా' },
  kn: { happy: 'ಸಂತೋಷವಾಗಿ', calm: 'ಶಾಂತವಾಗಿ', joyful: 'ಖುಷಿಯಾಗಿ', full: 'ತೃಪ್ತಿಯಾಗಿ', sweet: 'ಸಿಹಿಯಾಗಿ' },
  ta: { happy: 'மகிழ்ச்சியாக', calm: 'அமைதியாக', joyful: 'மகிழ்வாக', full: 'திருப்தியாக', sweet: 'இனிப்பாக' },
}
export function indicAdjGloss(lang: IndicLang, adj: AdjKey, sel: Sel, when: StoryWhen): string {
  const mango = adj === 'ripe' || adj === 'sweet'
  const who = mango ? MANGO_GLOSS[lang][sel.num] : person(lang, sel, 'nom')
  const slot: Slot = mango ? (sel.num ? 8 : 7) : slotOf(sel)
  if (lang === 'te') {
    if (adj === 'ripe') {
      const ripen: Stems = { past: 'పండా', past3s: 'పండింది', pres: 'పండుత', fut: 'పండుత', lot: ['', '', 'పండనీ'], vidhi: 'పండాలి', you: '' }
      return `${who} ${when === 'lat' ? (sel.num ? 'పండుగా ఉన్నాయి' : 'పండుగా ఉంది') : conjugate(lang, ripen, slot, when)}`
    }
    const be: Stems = { past: 'ఉన్నా', past3s: 'ఉంది', pres: 'ఉంట', fut: 'ఉంట', lot: ['ఉందాం', 'ఉండండి', 'ఉండనీ'], vidhi: 'ఉండాలి', you: 'ఉండు' }
    // Telugu says "is" and "was" of a state alike: సంతోషంగా ఉన్నాను
    return `${who} ${ADJ.te[adj]} ${conjugate(lang, be, slot, when === 'lat' ? 'lan' : when)}`
  }
  if (lang === 'kn') {
    // the copula joins the adverb: ಸಂತೋಷವಾಗಿ + ಇದ್ದೇನೆ → ಸಂತೋಷವಾಗಿದ್ದೇನೆ
    const be: Stems = { past: 'ದ್ದ', past3s: 'ತ್ತು', pres: 'ದ್ದ', fut: 'ರುವ', lot: ['ರೋಣ', 'ರಿ', 'ರಲಿ'], vidhi: 'ರಬೇಕು', you: 'ರು' }
    const cop = when === 'lat' && slot >= 7 ? (slot === 7 ? 'ದೆ' : 'ವೆ') : conjugate(lang, be, slot, when)
    return `${who} ${adj === 'ripe' ? 'ಹಣ್ಣಾಗಿ' : ADJ.kn[adj]}${cop}`
  }
  const be: Stems = { past: 'இருந்த', pres: 'இருக்கிற', fut: 'இருப்ப', lot: ['இருப்போம்', 'இருங்கள்', 'இருக்கட்டும்'], vidhi: 'இருக்க வேண்டும்', you: 'இரு' }
  const cop = conjugate(lang, be, slot, when)
  return adj === 'ripe' ? `${who} பழுத்த${cop.replace(/^இ/, 'ி')}`.replace('த' + 'ி', 'தி') : `${who} ${ADJ.ta[adj]} ${cop}`
}
