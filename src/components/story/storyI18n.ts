import { viewingScene, viewedGender, finiteRoles } from './storyRoles'
import { toScript, type Num } from '@/lib/grammar'
import type { Lang } from '@/lib/i18n'
import type { ConvModeSelection, StoryGender, StoryPerson, StoryVerbKey, StoryWhen } from './storyData'
import { MANGO_GLOSS, PRONOUN_GLOSS, conjugateIndicVerb, indicAdjGloss, indicPraiseGloss, indicStoryGloss } from './storyIndic'
import { KRDANTA_LIST, suffixFor, joinWithAnusvara } from './storyKrdanta'

export type StoryCopy = {
  heroTitle: string
  heroSub: string
  beginWithA: string
  scrollCue: string
  couple1Labels: Record<'talk' | 'look' | 'fall' | 'catch' | 'eat' | 'give' | 'throw', string>
  couple1AdjLabels: Record<'ripe' | 'sweet' | 'full', string>
  couple2Labels: Record<'stand' | 'ask' | 'praise' | 'sit' | 'smile' | 'adj-happy' | 'adj-calm' | 'adj-joyful', string>
  womanStands: string
  womanAsks: string
  manSits: string
  bothLaugh: string
  sutrasLine: string
  tapDrum: string
  sounding: string
  tapAgain: string
  skip: string
  adjHappy: string
  adjCalm: string
  learnEyebrow: string
  learnTitle: string
  learnBody: string
  learnCta: string
  practiseEyebrow: string
  practisePrompt: string
  practiseCorrect: string
  practiseWrongI: string
  practiseWrongHe: string
  faq1Q: string
  faq1A: string
  faq2Q: string
  faq2A: string
  personSingle: string
  thenLabel: string
}

export const STORY_COPY: Record<Lang, StoryCopy> = {
  en: {
    heroTitle: 'Sanskrit, spoken in your everyday moments.',
    heroSub: 'From a falling mango to a morning greeting — live the language daily.',
    beginWithA: 'Begin with अ',
    scrollCue: 'Scroll to watch',
    couple1Labels: {
      talk: 'talk',
      look: 'look',
      fall: 'fall',
      catch: 'catch',
      eat: 'eat',
      give: 'give',
      throw: 'throw',
    },
    couple1AdjLabels: {
      ripe: 'ripe',
      sweet: 'sweet',
      full: 'satisfied',
    },
    couple2Labels: {
      stand: 'stand',
      ask: 'ask',
      praise: 'compliment',
      sit: 'sit',
      smile: 'smile',
      'adj-happy': 'happy',
      'adj-calm': 'calm',
      'adj-joyful': 'joyful',
    },
    womanStands: 'Woman · stands',
    womanAsks: 'Woman · asks',
    manSits: 'Man · sits',
    bothLaugh: 'Both · laugh',
    sutrasLine: "This is where the journey of the language began — fourteen sounds from Shiva's drum, on which Pāṇini built Sanskrit.",
    tapDrum: 'Tap the drum',
    sounding: 'Sounding…',
    tapAgain: 'Tap again',
    skip: 'Skip',
    adjHappy: 'Adj · happy',
    adjCalm: 'Adj · calm',
    learnEyebrow: 'Learn',
    learnTitle: 'Begin from zero',
    learnBody: 'Thirty short steps from your first sentence to everyday conversation.',
    learnCta: 'Begin from zero →',
    practiseEyebrow: 'Practise',
    practisePrompt: 'Pick the ending for "you eat":',
    practiseCorrect: 'Correct — tvaṃ khādasi (त्वम् खादसि) = you eat.',
    practiseWrongI: 'Not quite — -āmi is for I (aham). Try -asi.',
    practiseWrongHe: 'Not quite — -ati is for he/she (saḥ/sā). Try -asi.',
    faq1Q: 'Do I need to read Devanagari?',
    faq1A: 'No. It is good to know, and you can learn it here.',
    faq2Q: 'I know no Sanskrit. Can I start?',
    faq2A: 'Yes. Begin from zero.',
    personSingle: 'I',
    thenLabel: 'Then',
  },
  te: {
    heroTitle: 'రోజువారీ మాటల్లోనే సంస్కృతం.',
    heroSub: 'పండు రాలడం నుంచి ఉదయం పలకరింపు వరకు — సంస్కృతాన్ని రోజూ మాట్లాడండి.',
    beginWithA: 'अ తో మొదలెట్టండి',
    scrollCue: 'కిందికి స్క్రోల్ చేయండి',
    couple1Labels: {
      talk: 'మాట్లాడు',
      look: 'చూడు',
      fall: 'రాలు',
      catch: 'పట్టు',
      eat: 'తిను',
      give: 'ఇవ్వు',
      throw: 'విసురు',
    },
    couple1AdjLabels: {
      ripe: 'పండిన',
      sweet: 'తియ్యని',
      full: 'తృప్తి',
    },
    couple2Labels: {
      stand: 'నిలబడు',
      ask: 'అడుగు',
      praise: 'మెచ్చుకో',
      sit: 'కూర్చో',
      smile: 'నవ్వు',
      'adj-happy': 'సంతోషం',
      'adj-calm': 'శాంతం',
      'adj-joyful': 'ఆనందం',
    },
    womanStands: 'ఆమె · నిలబడింది',
    womanAsks: 'ఆమె · అడుగుతోంది',
    manSits: 'అతను · కూర్చున్నాడు',
    bothLaugh: 'ఇద్దరూ · నవ్వుతున్నారు',
    sutrasLine: 'భాష ప్రయాణం మొదలైంది ఇక్కడే — శివుడి డమరుకం నుంచి 14 ధ్వనులు, వీటిపైనే పాణిని సంస్కృతాన్ని నిర్మించారు.',
    tapDrum: 'డమరుకం మోగించండి',
    sounding: 'మోగుతోంది…',
    tapAgain: 'మళ్ళీ మోగించండి',
    skip: 'దాటవేయండి',
    adjHappy: 'విశేషణం · ఆనందం',
    adjCalm: 'విశేషణం · శాంతం',
    learnEyebrow: 'నేర్చుకోండి',
    learnTitle: 'సున్నా నుంచి నేర్చుకోండి',
    learnBody: 'మొదటి వాక్యం నుంచి రోజువారీ మాటల వరకు 30 చిన్న అడుగులు.',
    learnCta: 'మొదలుపెట్టండి →',
    practiseEyebrow: 'సాధన',
    practisePrompt: '"నువ్వు తింటావు" కి సరైన పదం ఎంచుకోండి:',
    practiseCorrect: 'సరైనది — tvaṃ khādasi (त्वम् खादसि) = నువ్వు తింటావు.',
    practiseWrongI: 'కాదు — -āmi అంటే నేను (aham). -asi ప్రయత్నించండి.',
    practiseWrongHe: 'కాదు — -ati అంటే అతను/ఆమె (saḥ/sā). -asi ప్రయత్నించండి.',
    faq1Q: 'దేవనాగరి చదవడం రావాలా?',
    faq1A: 'అవసరం లేదు. నేర్చుకుంటే మంచిది, ఇక్కడే నేర్చుకోవచ్చు.',
    faq2Q: 'నాకు సంస్కృతం అస్సలు రాదు. మొదలుపెట్టవచ్చా?',
    faq2A: 'తప్పకుండా. సున్నా నుంచి మొదలెట్టొచ్చు.',
    personSingle: 'నేను',
    thenLabel: 'తర్వాత',
  },
  kn: {
    heroTitle: 'ದಿನನಿತ್ಯದ ಮಾತಲ್ಲಿ ಸಂಸ್ಕೃತ.',
    heroSub: 'ಬೀಳುವ ಮಾವಿನಿಂದ ಬೆಳಗಿನ ನಮಸ್ಕಾರದವರೆಗೆ — ಪ್ರತಿದಿನ ಸಂಸ್ಕೃತ ಮಾತಾಡಿ.',
    beginWithA: 'अ ಇಂದ ಶುರುಮಾಡಿ',
    scrollCue: 'ಕೆಳಗೆ ಸ್ಕ್ರಾಲ್ ಮಾಡಿ',
    couple1Labels: {
      talk: 'ಮಾತಾಡು',
      look: 'ನೋಡು',
      fall: 'ಬೀಳು',
      catch: 'ಹಿಡಿ',
      eat: 'ತಿನ್ನು',
      give: 'ಕೊಡು',
      throw: 'ಎಸೆ',
    },
    couple1AdjLabels: {
      ripe: 'ಹಣ್ಣಾದ',
      sweet: 'ಸಿಹಿ',
      full: 'ತೃಪ್ತಿ',
    },
    couple2Labels: {
      stand: 'ನಿಲ್ಲು',
      ask: 'ಕೇಳು',
      praise: 'ಹೊಗಳು',
      sit: 'ಕೂರು',
      smile: 'ನಗು',
      'adj-happy': 'ಸಂತೋಷ',
      'adj-calm': 'ಶಾಂತ',
      'adj-joyful': 'ಖುಷಿ',
    },
    womanStands: 'ಅವಳು · ನಿಂತಿದ್ದಾಳೆ',
    womanAsks: 'ಅವಳು · ಕೇಳುತ್ತಿದ್ದಾಳೆ',
    manSits: 'ಅವನು · ಕುಳಿತಿದ್ದಾನೆ',
    bothLaugh: 'ಇಬ್ಬರೂ · ನಗುತ್ತಿದ್ದಾರೆ',
    sutrasLine: 'ಭಾಷೆಯ ಪಯಣ ಶುರುವಾಗಿದ್ದು ಇಲ್ಲೇ — ಶಿವನ ಡಮರುಗದಿಂದ 14 ಸದ್ದುಗಳು, ಇವುಗಳ ಮೇಲೆಯೇ ಪಾಣಿನಿ ಸಂಸ್ಕೃತವನ್ನು ಕಟ್ಟಿದರು.',
    tapDrum: 'ಡಮರುಗ ಬಾರಿಸಿ',
    sounding: 'ಧ್ವನಿಸುತ್ತಿದೆ…',
    tapAgain: 'ಮತ್ತೆ ಬಾರಿಸಿ',
    skip: 'ಬಿಡಿ',
    adjHappy: 'ವಿಶೇಷಣ · ಸಂತೋಷ',
    adjCalm: 'ವಿಶೇಷಣ · ಶಾಂತ',
    learnEyebrow: 'ಕಲಿಯಿರಿ',
    learnTitle: 'ಸೊನ್ನೆಯಿಂದ ಶುರುಮಾಡಿ',
    learnBody: 'ಮೊದಲ ಮಾತಿನಿಂದ ದಿನನಿತ್ಯದ ಮಾತುಕತೆಯವರೆಗೆ 30 ಚಿಕ್ಕ ಹೆಜ್ಜೆಗಳು.',
    learnCta: 'ಶುರುಮಾಡಿ →',
    practiseEyebrow: 'ಅಭ್ಯಾಸ',
    practisePrompt: '"ನೀನು ತಿನ್ನುತ್ತೀಯೆ" ಗೆ ಸರಿಯಾದದ್ದನ್ನು ಆರಿಸಿ:',
    practiseCorrect: 'ಸರಿ — tvaṃ khādasi (त्वम् खादसि) = ನೀನು ತಿನ್ನುತ್ತೀಯೆ.',
    practiseWrongI: 'ಅಲ್ಲ — -āmi ಎಂದರೆ ನಾನು (aham). -asi ಪ್ರಯತ್ನಿಸಿ.',
    practiseWrongHe: 'ಅಲ್ಲ — -ati ಎಂದರೆ ಅವನು/ಅವಳು (saḥ/sā). -asi ಪ್ರಯತ್ನಿಸಿ.',
    faq1Q: 'ದೇವನಾಗರಿ ಓದಲು ಬರಬೇಕೇ?',
    faq1A: 'ಬೇಡ. ಕಲಿತರೆ ಒಳ್ಳೆಯದು, ಇಲ್ಲೇ ಕಲಿಯಬಹುದು.',
    faq2Q: 'ನನಗೆ ಸಂಸ್ಕೃತವೇ ಬರುವುದಿಲ್ಲ. ಶುರು ಮಾಡಬಹುದೇ?',
    faq2A: 'ಹೌದು. ಸೊನ್ನೆಯಿಂದ ಶುರುಮಾಡಿ.',
    personSingle: 'ನಾನು',
    thenLabel: 'ಆಗ',
  },
  ta: {
    heroTitle: 'அன்றாடப் பேச்சில் சமஸ்கிருதம்.',
    heroSub: 'விழும் மாம்பழம் முதல் காலை வணக்கம் வரை — தினமும் பேசிப் பழகுங்கள்.',
    beginWithA: 'अ-வில் தொடங்குங்கள்',
    scrollCue: 'கீழே ஸ்க்ரோல் செய்யுங்கள்',
    couple1Labels: {
      talk: 'பேசு',
      look: 'பார்',
      fall: 'விழு',
      catch: 'பிடி',
      eat: 'சாப்பிடு',
      give: 'கொடு',
      throw: 'வீசு',
    },
    couple1AdjLabels: {
      ripe: 'பழுத்த',
      sweet: 'இனிப்பு',
      full: 'திருப்தி',
    },
    couple2Labels: {
      stand: 'நில்',
      ask: 'கேள்',
      praise: 'பாராட்டு',
      sit: 'உட்கார்',
      smile: 'சிரி',
      'adj-happy': 'மகிழ்ச்சி',
      'adj-calm': 'அமைதி',
      'adj-joyful': 'உவகை',
    },
    womanStands: 'அவள் · நிற்கிறாள்',
    womanAsks: 'அவள் · கேட்கிறாள்',
    manSits: 'அவன் · அமர்கிறான்',
    bothLaugh: 'இருவரும் · சிரிக்கிறார்கள்',
    sutrasLine: 'மொழியின் பயணம் தொடங்கியது இங்கேதான் — சிவனின் உடுக்கையிலிருந்து 14 ஒலிகள், இவற்றின் மேல்தான் பாணினி சமஸ்கிருதத்தை அமைத்தார்.',
    tapDrum: 'உடுக்கையைத் தட்டுங்கள்',
    sounding: 'ஒலிக்கிறது…',
    tapAgain: 'மீண்டும் தட்டுங்கள்',
    skip: 'தவிர்',
    adjHappy: 'பெயரடை · மகிழ்ச்சி',
    adjCalm: 'பெயரடை · அமைதி',
    learnEyebrow: 'கற்க',
    learnTitle: 'முதலிலிருந்து தொடங்குங்கள்',
    learnBody: 'முதல் வாக்கியத்திலிருந்து அன்றாடப் பேச்சு வரை 30 எளிய படிகள்.',
    learnCta: 'தொடங்குங்கள் →',
    practiseEyebrow: 'பயிற்சி',
    practisePrompt: '"நீ சாப்பிடுகிறாய்" — சரியான முடிவைத் தேர்ந்தெடு:',
    practiseCorrect: 'சரி — tvaṃ khādasi (त्वम् खादसि) = நீ சாப்பிடுகிறாய்.',
    practiseWrongI: 'இல்லை — -āmi என்பது நான் (aham). -asi முயற்சி செய்யுங்கள்.',
    practiseWrongHe: 'இல்லை — -ati என்பது அவன்/அவள் (saḥ/sā). -asi முயற்சி செய்யுங்கள்.',
    faq1Q: 'தேவநாகரி படிக்கத் தெரிய வேண்டுமா?',
    faq1A: 'தேவையில்லை. கற்றுக்கொள்வது நல்லது, இங்கேயே கற்றுக்கொள்ளலாம்.',
    faq2Q: 'எனக்கு சமஸ்கிருதம் சுத்தமாகத் தெரியாது. தொடங்கலாமா?',
    faq2A: 'ஆம். முதலிலிருந்து தொடங்கலாம்.',
    personSingle: 'நான்',
    thenLabel: 'பின்',
  },
}

// [past, present-non3sg, present-3sg, future, base-infinitive]
const VERB_GLOSS_EN: Record<StoryVerbKey, [string, string, string, string, string]> = {
  khad: ['ate', 'eat', 'eats', 'will eat', 'eat'],
  pat: ['fell', 'fall', 'falls', 'will fall', 'fall'],
  stha: ['stood', 'stand', 'stands', 'will stand', 'stand'],
  pracch: ['asked', 'ask', 'asks', 'will ask', 'ask'],
  upavish: ['sat', 'sit', 'sits', 'will sit', 'sit'],
  has: ['laughed', 'laugh', 'laughs', 'will laugh', 'laugh'],
  da: ['gave', 'give', 'gives', 'will give', 'give'],
  grah: ['caught', 'catch', 'catches', 'will catch', 'catch'],
  vad: ['talked', 'talk', 'talks', 'will talk', 'talk'],
  drish: ['looked', 'look', 'looks', 'will look', 'look'],
  kship: ['threw', 'throw', 'throws', 'will throw', 'throw'],
}

const PASSIVE_PASTPART_EN: Record<StoryVerbKey, string> = {
  khad: 'eaten',
  pat: 'fallen',
  stha: 'stood',
  pracch: 'asked',
  upavish: 'sat',
  has: 'laughed',
  da: 'given',
  grah: 'caught',
  vad: 'spoken',
  drish: 'seen',
  kship: 'thrown',
}

const VERB_GERUND_EN: Record<StoryVerbKey, string> = {
  khad: 'eating',
  pat: 'falling',
  stha: 'standing',
  pracch: 'asking',
  upavish: 'sitting',
  has: 'laughing',
  da: 'giving',
  grah: 'catching',
  vad: 'talking',
  drish: 'looking',
  kship: 'throwing',
}

const VERB_AGENT_EN: Record<StoryVerbKey, string> = {
  khad: 'eater',
  pat: 'faller',
  stha: 'stander',
  pracch: 'asker',
  upavish: 'sitter',
  has: 'laugher',
  da: 'giver',
  grah: 'catcher',
  vad: 'speaker',
  drish: 'seer',
  kship: 'thrower',
}

const GEN_LABEL_EN: Record<StoryGender, string> = {
  m: 'masculine',
  f: 'feminine',
  n: 'neuter',
}

export type ConvExampleTip = {
  title: string
  rule: string
  exampleSa: string
  exampleGloss: string
}

/** The example for the chosen construction, joined by the same मोऽनुस्वारः rule as the story sentences. */
export function convExampleTip(lang: Lang, conv?: ConvModeSelection, root: StoryVerbKey | null = null): ConvExampleTip | null {
  const scene = root && viewingScene(root, conv)
  if (scene === 'while') return {
    title: 'While looking · शतृ', rule: 'The same person looks and laughs. The participle agrees with the viewer in gender and number.',
    exampleSa: 'अहं तां पश्यन्ती हसामि', exampleGloss: 'I laugh while looking at her (female speaker).',
  }
  if (conv?.expr === 'after-seeing') {
    const impersonal = conv.voice === 'bhave'
    return {
      title: 'After seeing · क्त्वा',
      rule: impersonal ? 'The doer takes the instrumental. हस्यते stays singular and दृष्ट्वा stays unchanged.'
        : 'The same person sees first and then laughs. दृष्ट्वा stays unchanged.',
      exampleSa: impersonal ? 'मया तां दृष्ट्वा हस्यते' : 'अहं तां दृष्ट्वा हसामि',
      exampleGloss: 'I laugh after seeing her.',
    }
  }
  const tip = rawExampleTip(lang, conv)
  if (tip && root && conv?.krdanta === 'having-done' && root === 'upavish') {
    return { title: 'Having done · ल्यप्', rule: 'ल्यप् follows the prefix उप here.', exampleSa: 'सा उपविश्य हसति', exampleGloss: 'Having sat down, she laughs.' }
  }
  if (tip && root && conv?.krdanta === 'to-be-done') {
    const suffix = suffixFor(root, KRDANTA_LIST.find(k => k.id === 'to-be-done')!)
    if (suffix === 'यत्') return { title: 'To be done · यत्', rule: 'Gerundive of दा.', exampleSa: 'आम्रं देयम्', exampleGloss: 'The mango is to be given.' }
    if (suffix === 'क्यप्') return { title: 'To be done · क्यप्', rule: 'Gerundive of दृश्.', exampleSa: 'चित्रं दृश्यम्', exampleGloss: 'The picture is to be seen.' }
  }
  if (tip && root === 'has' && conv?.krdanta === 'done') {
    return { title: 'One who laughed · क्त', rule: 'With intransitive हस्, क्त can describe the doer (3.4.72). For a conversational sentence use सा हसितवती.', exampleSa: 'हसिता', exampleGloss: 'One who has laughed (feminine)' }
  }
  if (tip && root === 'vad' && conv?.krdanta === 'done') {
    return { title: 'Spoken · क्त', rule: 'Use क्तवतु for the speaker’s completed action, as in सा उदितवती.', exampleSa: 'उदितम्', exampleGloss: 'What was said' }
  }
  if (tip && conv?.family === 'nic' && conv.voice === 'karmani') {
    tip.rule = 'The instrumental names the causer. The person who acts can be implicit. The same form may also be a basic passive, so context matters.'
    tip.exampleSa = 'मया आम्रं खाद्यते'
    tip.exampleGloss = 'I make someone eat the mango.'
  }
  if (tip && conv?.family === 'nic' && (root === 'drish' || root === 'pracch')) {
    tip.exampleSa = conv.voice === 'karmani' ? (root === 'drish' ? 'मया त्वम् आम्रं दर्श्यसे' : 'मया त्वं प्रश्नं प्रच्छ्यसे') : (root === 'drish' ? 'अहं त्वाम् आम्रं दर्शयामि' : 'अहं त्वां प्रश्नं प्रच्छयामि')
    tip.exampleGloss = root === 'drish' ? 'I show you the mango.' : 'I make someone ask you a question.'
    tip.rule = root === 'drish' ? 'The person sees the mango. The causer shows it to them.'
      : 'The person is asked a question. The causer gets someone else to ask it.'
  }
  return tip && { ...tip, exampleSa: joinWithAnusvara(tip.exampleSa.split(' ')) }
}

function rawExampleTip(lang: Lang, conv?: ConvModeSelection): ConvExampleTip | null {
  if (!conv) return null
  if (conv.krdanta) {
    const meta = KRDANTA_LIST.find((x) => x.id === conv.krdanta)
    if (!meta) return null
    const rules: Record<typeof meta.id, [string, string, string]> = {
      doing: ['Active present participle — agrees in gender & number.', 'सा आम्रम् खादन्ती', 'She, eating the mango'],
      'being-done': ['Passive present participle — agrees with the object.', 'तया आम्रम् खाद्यमानम्', 'The mango being eaten by her'],
      done: ['Past participle (क्त) — agrees with object (or doer if intransitive).', 'तया आम्रम् खादितम्', 'The mango was eaten by her'],
      'has-done': ['Active past participle (क्तवतु) — natural spoken past.', 'सा आम्रम् खादितवती', 'She has eaten the mango'],
      'having-done': ['क्त्वा — “after doing…”.', 'सा खादित्वा हसति', 'Having eaten, she laughs'],
      'to-do': ['Infinitive (तुमुन्) — “to do…” / purpose.', 'सा आम्रम् खादितुम् इच्छति', 'She wants to eat the mango'],
      'must-do': ['Gerundive (तव्यत्) — context determines the strength of obligation.', 'तया आम्रम् खादितव्यम्', 'The mango must be eaten by her'],
      'should-do': ['Gerundive (अनीयर्) — context determines the strength of obligation.', 'तया आम्रम् खादनीयम्', 'The mango must be eaten by her'],
      'to-be-done': ['Gerundive (ण्यत्) — potential (“to be done”).', 'तया आम्रम् खाद्यम्', 'The mango is to be eaten by her'],
      'going-to-do': ['Future participle — “about to / going to do”.', 'सा आम्रम् खादिष्यन्ती', 'She, about to eat the mango'],
      doer: ['Agent noun (तृच्) — “the one who does…”.', 'सा खादित्री', 'She is the eater'],
      'act-of-doing': ['Action noun (ल्युट्) — neuter “the act of…”.', 'आम्रस्य खादनम्', 'The eating of the mango'],
    }
    const [rule, exampleSa, exampleGloss] = rules[meta.id]
    return {
      title: `${meta.label} · ${meta.saName}`,
      rule,
      exampleSa,
      exampleGloss,
    }
  }
  if (conv.expr === 'wants') {
    return {
      title: 'Wants to do · तुमुन् + इष्',
      rule: 'Combines तुमुन् (“to do”) with इच्छति (“wants”) — natural everyday Sanskrit.',
      exampleSa: 'सा आम्रम् खादितुम् इच्छति',
      exampleGloss:
        lang === 'te'
          ? 'ఆమె మామిడి పండు తినాలనుకుంటుంది.'
          : lang === 'kn'
            ? 'ಅವಳು ಮಾವಿನ ಹಣ್ಣು ತಿನ್ನಲು ಬಯಸುತ್ತಾಳೆ.'
            : lang === 'ta'
              ? 'அவள் மாம்பழம் சாப்பிட விரும்புகிறாள்.'
              : 'She wants to eat the mango.',
    }
  }
  if (conv.expr === 'can') {
    return {
      title: 'Can do · तुमुन् + शक्',
      rule: 'Combines तुमुन् (“to do”) with शक्नोति (“is able to”).',
      exampleSa: 'सा आम्रम् खादितुं शक्नोति',
      exampleGloss:
        lang === 'te'
          ? 'ఆమె మామిడి పండు తినగలదు.'
          : lang === 'kn'
            ? 'ಅವಳು ಮಾವಿನ ಹಣ್ಣು ತಿನ್ನಬಲ್ಲಳು.'
            : lang === 'ta'
              ? 'அவளால் மாம்பழம் சாப்பிட முடியும்.'
              : 'She can eat the mango.',
    }
  }
  if (conv.expr === 'repeatedly') {
    return {
      title: 'Doing repeatedly · पुनः पुनः',
      rule: 'Uses पुनः पुनः (“again and again”) with a normal verb instead of rare यङ्.',
      exampleSa: 'सा आम्रम् पुनः पुनः खादति',
      exampleGloss:
        lang === 'te'
          ? 'ఆమె మామిడి పండును మళ్ళీ మళ్ళీ తింటుంది.'
          : lang === 'kn'
            ? 'ಅವಳು ಮಾವಿನ ಹಣ್ಣನ್ನು ಮತ್ತೆ ಮತ್ತೆ ತಿನ್ನುತ್ತಾಳೆ.'
            : lang === 'ta'
              ? 'அவள் மாம்பழத்தை மீண்டும் மீண்டும் சாப்பிடுகிறாள்.'
              : 'She eats the mango again and again.',
    }
  }
  if (conv.expr === 'while') {
    return {
      title: 'While doing · शतृ',
      rule: 'Present participle agreeing with the doer, plus the main verb: two actions at once.',
      exampleSa: 'सा आम्रम् खादन्ती हसति',
      exampleGloss:
        lang === 'te'
          ? 'ఆమె మామిడి పండును తింటూ నవ్వుతుంది.'
          : lang === 'kn'
            ? 'ಅವಳು ಮಾವಿನ ಹಣ್ಣನ್ನು ತಿನ್ನುತ್ತಾ ನಗುತ್ತಾಳೆ.'
            : lang === 'ta'
              ? 'அவள் மாம்பழத்தைச் சாப்பிட்டுக்கொண்டே சிரிக்கிறாள்.'
              : 'She laughs while eating the mango.',
    }
  }
  if (conv.family === 'nic') {
    return {
      title: lang === 'te' ? 'ణిచ్ · ప్రేరణార్థకం' : lang === 'kn' ? 'ಣಿಚ್ · ಪ್ರೇರಣಾರ್ಥಕ' : lang === 'ta' ? 'ணிச் · பிறவினை' : 'णिच् (ṇic) · Causative',
      rule:
        lang === 'te'
          ? 'ఇంకొకరితో పని చేయించడాన్ని తెలుపుతుంది.'
          : lang === 'kn'
            ? 'ಇನ್ನೊಬ್ಬರಿಂದ ಕೆಲಸ ಮಾಡಿಸುವುದನ್ನು ತಿಳಿಸುತ್ತದೆ.'
            : lang === 'ta'
              ? 'பிறரைச் செய்ய வைப்பதைக் குறிக்கும்.'
              : 'Making or causing someone else to do the action.',
      exampleSa: 'माता बालकेन आम्रम् खादयति',
      exampleGloss:
        lang === 'te'
          ? 'తల్లి పిల్లాడికి మామిడి పండు తినిపిస్తుంది.'
          : lang === 'kn'
            ? 'ತಾಯಿ ಮಗುವಿಗೆ ಮಾವಿನ ಹಣ್ಣು ತಿನ್ನಿಸುತ್ತಾಳೆ.'
            : lang === 'ta'
              ? 'தாய் குழந்தைக்கு மாம்பழம் ஊட்டுகிறாள்.'
              : 'The mother feeds (makes eat) the child a mango.',
    }
  }
  if (conv.voice === 'karmani') {
    return {
      title: lang === 'te' ? 'కర్మణి · Passive' : lang === 'kn' ? 'ಕರ್ಮಣಿ · Passive' : lang === 'ta' ? 'செயப்பாட்டு · Passive' : 'कर्मणि (karmaṇi) · Passive',
      rule:
        lang === 'te'
          ? 'పని చేసేవారి కంటే, ఆ పని దేనిపై జరిగిందో దానిపై దృష్టి పెడుతుంది.'
          : lang === 'kn'
            ? 'ಮಾಡುವವರಿಗಿಂತ, ಕ್ರಿಯೆ ಯಾವುದರ ಮೇಲೆ ನಡೆಯಿತೋ ಅದಕ್ಕೆ ಒತ್ತು ನೀಡುತ್ತದೆ.'
            : lang === 'ta'
              ? 'செய்பவரை விட, செயல் எதன் மீது நடக்கிறதோ அதை முதன்மைப்படுத்தும்.'
              : 'Focuses on what receives the action (“is done by…”).',
      exampleSa: 'तेन आम्रम् खाद्यते',
      exampleGloss:
        lang === 'te'
          ? 'అతని చేత మామిడి పండు తినబడుతుంది.'
          : lang === 'kn'
            ? 'ಅವನಿಂದ ಮಾವಿನ ಹಣ್ಣು ತಿನ್ನಲ್ಪಡುತ್ತದೆ.'
            : lang === 'ta'
              ? 'அவனால் மாம்பழம் சாப்பிடப்படுகிறது.'
              : 'The mango is eaten by him.',
    }
  }
  if (conv.voice === 'bhave') {
    return {
      title: 'भावे (bhāve) · Impersonal',
      rule: lang === 'kn' ? 'ಕರ್ತೃ ತೃತೀಯಾ ವಿಭಕ್ತಿಯಲ್ಲಿರುತ್ತದೆ. ಕ್ರಿಯಾಪದ ಯಾವಾಗಲೂ ಪ್ರಥಮ ಪುರುಷ ಏಕವಚನದಲ್ಲಿರುತ್ತದೆ.'
        : lang === 'te' ? 'కర్త తృతీయా విభక్తిలో ఉంటుంది. క్రియ ఎల్లప్పుడూ ప్రథమ పురుష ఏకవచనంలో ఉంటుంది.'
        : lang === 'ta' ? 'செய்பவர் மூன்றாம் வேற்றுமையில் வருவார். வினை எப்போதும் படர்க்கை ஒருமையில் வரும்.'
        : 'The doer takes the instrumental. The Sanskrit verb stays in the third person singular, even for several people.',
      exampleSa: 'तया हस्यते',
      exampleGloss: { en: 'She laughs.', kn: 'ಅವಳು ನಗುತ್ತಾಳೆ.', te: 'ఆమె నవ్వుతుంది.', ta: 'அவள் சிரிக்கிறாள்.' }[lang],
    }
  }
  return null
}

function convTag(lang: Lang, root: StoryVerbKey, conv?: ConvModeSelection): string {
  if (!conv) return ''
  const sc = LANG_SCRIPT[lang]
  const parts: string[] = []
  if (conv.family === 'nic') parts.push(lang === 'te' ? 'ప్రేరణార్థకం' : lang === 'kn' ? 'ಪ್ರೇರಣಾರ್ಥಕ' : lang === 'ta' ? 'பிறவினை' : 'causative')
  if (conv.voice === 'karmani') parts.push(lang === 'te' ? 'కర్మణి' : lang === 'kn' ? 'ಕರ್ಮಣಿ' : lang === 'ta' ? 'செயப்பாட்டு' : 'passive')
  if (conv.voice === 'bhave') parts.push(lang === 'te' ? 'భావే' : lang === 'kn' ? 'ಭಾವೇ' : lang === 'ta' ? 'பாவே' : 'impersonal')
  if (conv.expr === 'wants') parts.push(toScript('तुमुन् + इष्', sc))
  if (conv.expr === 'can') parts.push(toScript('तुमुन् + शक्', sc))
  if (conv.expr === 'repeatedly') parts.push(toScript('पुनः पुनः', sc))
  if (conv.expr === 'after-seeing') parts.push(toScript('क्त्वा', sc))
  if (conv.expr === 'while' || conv.expr === 'while-seeing') parts.push(toScript('शतृ', sc))
  if (conv.krdanta) {
    const meta = KRDANTA_LIST.find((x) => x.id === conv.krdanta)
    if (meta) parts.push(toScript(suffixFor(root, meta), sc))
  }
  return parts.length ? ` · ${parts.join(', ')}` : ''
}


// ---------------------------------------------------------------------------
// English. One builder for clauses, so mood, number and person are said the same way in every construction.
// ---------------------------------------------------------------------------
type Sel = { per: StoryPerson; num: Num; gen: StoryGender }
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)
const EN_OBLIQUE: Record<StoryPerson, [string, string, string]> = {
  u: ['me', 'us two', 'us'],
  m: ['you', 'you two', 'you all'],
  p: ['', 'the two of them', 'them'],
}
const enSubject = ({ per, num, gen }: Sel) => PRONOUN_GLOSS.en[per][gen][num]
const enOblique = ({ per, num, gen }: Sel) => (per === 'p' && num === 0 ? (gen === 'f' ? 'her' : gen === 'n' ? 'it' : 'him') : EN_OBLIQUE[per][num])
const enPossessive = ({ per, num, gen }: Sel) => (per === 'u' ? (num ? 'our' : 'my') : per === 'm' ? 'your' : num ? 'their' : gen === 'f' ? 'her' : gen === 'n' ? 'its' : 'his')
/** The other person in the scene, as the Sanskrit engine has it: I ↔ you, she ↔ he. */
const enOther = ({ per, gen }: Sel): Sel => ({ per: per === 'u' ? 'm' : per === 'm' ? 'u' : 'p', num: 0, gen: per === 'p' && gen !== 'f' ? 'f' : 'm' })

type EnVerb = { base: string; third: string; past: string; tail?: string }
/** subject + verb in the mood of the lakāra: लट् eats · लङ् ate · लृट् will eat · लोट् let her eat · विधिलिङ् should eat. */
function enClause(subj: { nom: string; obl: string; per: StoryPerson; num: Num }, v: EnVerb, when: StoryWhen): string {
  const tail = v.tail ? ` ${v.tail}` : ''
  if (when === 'lot') {
    if (subj.per === 'm') return `${subj.num ? `${cap(subj.nom)}, please` : 'Please'} ${v.base}${tail}.`
    return `Let ${subj.obl} ${v.base}${tail}.`
  }
  const verb = when === 'lan' ? v.past : when === 'lrt' ? `will ${v.base}` : when === 'vidhi' ? `should ${v.base}` : subj.per === 'p' && subj.num === 0 ? v.third : v.base
  return `${cap(subj.nom)} ${verb}${tail}.`
}
/** The same for "be": is eaten, was eaten, let it be eaten … */
function enBe(subj: { nom: string; obl: string; per: StoryPerson; num: Num }, rest: string, when: StoryWhen): string {
  if (when === 'lot') return subj.per === 'm' ? `May ${subj.nom} be ${rest}` : `Let ${subj.obl} be ${rest}`
  const one = subj.num === 0
  const be =
    when === 'lan' ? (one && subj.per !== 'm' ? 'was' : 'were')
      : when === 'lrt' ? 'will be'
        : when === 'vidhi' ? 'should be'
          : !one || subj.per === 'm' ? 'are' : subj.per === 'u' ? 'am' : 'is'
  return `${cap(subj.nom)} ${be} ${rest}`
}
const enPerson = (sel: Sel) => ({ nom: enSubject(sel), obl: enOblique(sel), per: sel.per, num: sel.num })
const enThing = (w: string, num: Num = 0) => ({ nom: w, obl: w, per: 'p' as const, num })

/** The scene's object as the verb takes it ("at him", "the mango to her") and as the subject of a passive. */
function enArgs(verbKey: StoryVerbKey, sel: Sel) {
  const o = enOther(sel)
  switch (verbKey) {
    case 'khad':
    case 'grah':
      return { obj: 'the mango', to: '', patient: enThing('the mango') }
    case 'kship':
      return { obj: 'the seed', to: '', patient: enThing('the seed') }
    case 'da':
      return { obj: `the mango to ${enOblique(o)}`, to: ` to ${enOblique(o)}`, patient: enThing('the mango') }
    case 'drish':
      return { obj: `at ${enOblique(o)}`, to: '', patient: enPerson(o) }
    case 'pracch':
      return { obj: enOblique(o), to: '', patient: enPerson(o) }
    default:
      return { obj: '', to: '', patient: null }
  }
}
const join = (...w: string[]) => w.filter(Boolean).join(' ')
/** "(feminine)", "(feminine, two)": what the Sanskrit ending shows and an English participle cannot. */
const enEnding = ({ num, gen }: Sel) => `(${GEN_LABEL_EN[gen]}${num === 1 ? ', two' : num === 2 ? ', many' : ''})`

function enNonfinite(verbKey: StoryVerbKey, sel: Sel, conv: ConvModeSelection): string {
  const v = VERB_GLOSS_EN[verbKey], ger = VERB_GERUND_EN[verbKey], pp = PASSIVE_PASTPART_EN[verbKey]
  const { obj, to, patient } = enArgs(verbKey, sel)
  const perfect = verbKey === 'drish' ? 'looked' : pp // "has looked at him", but "he was seen"
  const n = sel.num
  if (verbKey === 'pat') {
    const of = ['the mango', 'the two mangoes', 'the mangoes'][n]
    switch (conv.krdanta) {
      case 'doing': return ['The falling mango', 'Two falling mangoes', 'Falling mangoes'][n]
      case 'going-to-do': return ['The mango about to fall', 'Two mangoes about to fall', 'Mangoes about to fall'][n]
      case 'done': return ['The fallen mango', 'Two fallen mangoes', 'Fallen mangoes'][n]
      case 'has-done': return `${cap(MANGO_GLOSS.en[n])} ${n ? 'have' : 'has'} fallen.`
      case 'act-of-doing': return `The falling of ${of}`
    }
  }
  switch (conv.krdanta!) {
    case 'doing': return `${join(cap(ger), obj)} ${enEnding(sel)}`
    case 'going-to-do': return `${join('Going to', v[4], obj)} ${enEnding(sel)}`
    case 'being-done': return `${cap(patient!.nom)} being ${pp}`
    case 'done': return verbKey === 'vad' ? 'What was said' : patient ? `${cap(patient.nom)}, who has been ${pp}`.replace(/^(The \w+), who/, '$1 that') : `${['One', 'Two', 'Many'][n]} who ${n ? 'have' : 'has'} ${pp} (${GEN_LABEL_EN[sel.gen]})`
    case 'has-done': return `${cap(enSubject(sel))} ${sel.per === 'p' && n === 0 ? 'has' : 'have'} ${join(perfect, obj)}.`
    case 'having-done': return join('Having', perfect, obj)
    case 'to-do': return join('To', v[4], obj)
    case 'must-do':
    case 'should-do':
    case 'to-be-done': {
      const k = conv.krdanta
      if (!patient) return verbKey === 'vad' ? `It ${k !== 'to-be-done' ? 'must be' : 'is to be'} spoken.` : `One ${k !== 'to-be-done' ? 'must' : 'is to'} ${v[4]}.`
      return `${cap(patient.nom)} ${k !== 'to-be-done' ? 'must be' : 'is to be'} ${pp}${to}.`
    }
    case 'doer': {
      const noun = `${n === 1 ? 'two ' : ''}${VERB_AGENT_EN[verbKey]}${n ? 's' : ''}`
      const of = obj ? ` of ${obj.replace(/^at /, '')}` : ''
      return `The ${noun}${of}${sel.gen !== 'm' || !of ? ` (${GEN_LABEL_EN[sel.gen]})` : ''}`
    }
    case 'act-of-doing': {
      const who = conv.lyutAgent && conv.lyutAgent !== 'none' ? LYUT_AGENT_EN[conv.lyutAgent] : null
      if (who && !patient) return `${cap(enPossessive(who))} ${ger}` // मम हसनम्
      return `${join('The act of', ger, obj)}${who ? ` by ${enOblique(who)}` : ''}`
    }
  }
}
const LYUT_AGENT_EN: Record<string, Sel> = {
  me: { per: 'u', num: 0, gen: 'm' },
  you: { per: 'm', num: 0, gen: 'm' },
  him: { per: 'p', num: 0, gen: 'm' },
  her: { per: 'p', num: 0, gen: 'f' },
  us: { per: 'u', num: 2, gen: 'm' },
}

function enStoryGloss(verbKey: StoryVerbKey, sel: Sel, when: StoryWhen, conv?: ConvModeSelection): string {
  if (conv?.krdanta) return enNonfinite(verbKey, sel, conv)
  const v = VERB_GLOSS_EN[verbKey], { obj, to, patient } = enArgs(verbKey, sel)
  const subj = verbKey === 'pat' ? enThing(MANGO_GLOSS.en[sel.num], sel.num) : enPerson(sel)
  if (conv?.expr === 'wants') return enClause(subj, { base: 'want', third: 'wants', past: 'wanted', tail: join('to', v[4], obj) }, when)
  if (conv?.expr === 'can') {
    const act = join(v[4], obj)
    if (when === 'lat') return `${cap(subj.nom)} can ${act}.`
    if (when === 'lan') return `${cap(subj.nom)} could ${act}.`
    if (when === 'lot') return `May ${subj.nom === 'I' ? 'I' : subj.nom} be able to ${act}.`
    return `${cap(subj.nom)} ${when === 'lrt' ? 'will' : 'should'} be able to ${act}.`
  }
  const scene = viewingScene(verbKey, conv)
  if (scene) {
    const target = viewedGender(sel) === 'f' ? 'her' : 'him'
    const tail = join(scene === 'after' ? 'after seeing' : 'while looking at', target)
    return enClause(subj, { base: 'laugh', third: 'laughs', past: 'laughed', tail }, 'lat')
  }
  if (conv?.expr === 'while') {
    if (verbKey === 'pat') return `${cap(subj.nom)} ${sel.num ? 'are' : 'is'} seen while falling.`
    const main = VERB_GLOSS_EN[verbKey === 'has' ? 'vad' : 'has']
    return enClause(subj, { base: main[1], third: main[2], past: main[0], tail: join('while', VERB_GERUND_EN[verbKey], obj) }, 'lat')
  }
  const { personalCausee, questioned, passiveGloss } = finiteRoles(verbKey, conv)
  if (conv && passiveGloss) {
    const by = conv.voice === 'karmani' && conv.lyutAgent === 'none' ? '' : ` by ${enOblique(sel)}`
    if (patient && questioned) return `${enBe(patient, 'asked a question at someone’s request', when)}.`
    if (patient && personalCausee) {
      return `${enBe(patient, `shown the mango${by}`, when)}.`
    }
    const pp = PASSIVE_PASTPART_EN[verbKey]
    return `${enBe(patient ?? enThing('it'), conv.family === 'nic' ? `caused${by} to be ${pp}${to}` : `${pp}${to}${by}`, when)}.`
  }
  if (questioned) return enClause(subj, { base: 'make', third: 'makes', past: 'made', tail: join('someone ask', obj, 'a question') }, when)
  if (personalCausee) {
    return enClause(subj, { base: 'show', third: 'shows', past: 'showed', tail: join(enOblique(enOther(sel)), 'the mango') }, when)
  }
  if (conv?.family === 'nic') return enClause(subj, { base: 'make', third: 'makes', past: 'made', tail: join('someone', v[4], obj) }, when)
  return enClause(subj, { base: v[4], third: v[2], past: v[0], tail: join(obj, conv?.expr === 'repeatedly' ? 'again and again' : '') }, when)
}

export function localizedAdjGloss(
  lang: Lang,
  adjKey: 'happy' | 'calm' | 'joyful' | 'ripe' | 'sweet' | 'full',
  per: StoryPerson,
  num: Num,
  gen: StoryGender,
  when: StoryWhen,
): string {
  if (lang !== 'en') return indicAdjGloss(lang, adjKey, { per, num, gen }, when)
  const subj = adjKey === 'ripe' || adjKey === 'sweet' ? enThing(MANGO_GLOSS.en[num], num) : enPerson({ per, num, gen })
  return enBe(subj, adjKey === 'full' ? 'satisfied' : adjKey, when)
}

export function localizedStoryGloss(
  lang: Lang,
  verbKey: StoryVerbKey,
  per: StoryPerson,
  num: Num,
  gen: StoryGender,
  when: StoryWhen,
  conv?: ConvModeSelection,
): string {
  const sel: Sel = { per, num, gen }
  return lang === 'en' ? enStoryGloss(verbKey, sel, when, conv) : `${indicStoryGloss(lang, verbKey, sel, when, conv)}${convTag(lang, verbKey, conv)}`
}

const LANG_SCRIPT = { en: 'deva', te: 'telu', kn: 'knda', ta: 'taml' } as const

export function localizedPairedGloss(
  lang: Lang,
  partnerVerb: 'drish' | 'grah' | 'shru' | 'uttar' | 'has' | 'praise_main',
  partnerGen: StoryGender,
  when: StoryWhen,
  per: StoryPerson = 'p',
  num: Num = 0,
): string {
  const past = when === 'lan'
  if (partnerVerb === 'praise_main') {
    const sel: Sel = { per, num, gen: partnerGen }
    if (lang !== 'en') return indicPraiseGloss(lang, sel, when)
    return enClause(enPerson(sel), { base: 'compliment', third: 'compliments', past: 'complimented', tail: enOblique(enOther(sel)) }, when).replace(/\.$/, '')
  }

  const pWord = PRONOUN_GLOSS[lang].p[partnerGen][0]
  if (lang === 'en') {
    const map: Record<'drish' | 'grah' | 'shru' | 'uttar' | 'has', [string, string, string, string]> = {
      drish: ['watched', 'watches', 'will watch', 'watch'],
      grah: ['took', 'takes', 'will take', 'take'],
      shru: ['listened', 'listens', 'will listen', 'listen'],
      uttar: ['replied', 'replies', 'will reply', 'reply'],
      has: ['smiled', 'smiles', 'will smile', 'smile'],
    }
    const v = map[partnerVerb]
    if (when === 'lot') return `Let ${partnerGen === 'f' ? 'her' : 'him'} ${v[3]}`
    const vWord = past ? v[0] : when === 'lrt' ? v[2] : when === 'vidhi' ? `should ${v[3]}` : v[1]
    return `${cap(pWord)} ${vWord}`
  }
  if (partnerVerb === 'shru' || partnerVerb === 'uttar') {
    if (lang === 'te') {
      const w =
        partnerVerb === 'shru'
          ? past
            ? (partnerGen === 'f' ? 'విన్నది' : 'విన్నాడు')
            : when === 'lrt'
              ? (partnerGen === 'f' ? 'వింటుంది' : 'వింటాడు')
              : when === 'lot'
                ? 'విననీ'
                : when === 'vidhi'
                  ? 'వినాలి'
                  : (partnerGen === 'f' ? 'వింటుంది' : 'వింటాడు')
          : past
            ? (partnerGen === 'f' ? 'బదులిచ్చింది' : 'బదులిచ్చాడు')
            : when === 'lrt'
              ? (partnerGen === 'f' ? 'బదులిస్తుంది' : 'బదులిస్తాడు')
              : when === 'lot'
                ? 'బదులివ్వనీ'
                : when === 'vidhi'
                  ? 'బదులివ్వాలి'
                  : (partnerGen === 'f' ? 'బదులిస్తుంది' : 'బదులిస్తాడు')
      return `${pWord} ${w}`
    }
    if (lang === 'kn') {
      const w =
        partnerVerb === 'shru'
          ? past
            ? (partnerGen === 'f' ? 'ಆಲಿಸಿದಳು' : 'ಆಲಿಸಿದನು')
            : when === 'lrt'
              ? (partnerGen === 'f' ? 'ಆಲಿಸುವಳು' : 'ಆಲಿಸುವನು')
              : when === 'lot'
                ? 'ಆಲಿಸಲಿ'
                : when === 'vidhi'
                  ? 'ಆಲಿಸಬೇಕು'
                  : (partnerGen === 'f' ? 'ಆಲಿಸುತ್ತಾಳೆ' : 'ಆಲಿಸುತ್ತಾನೆ')
          : past
            ? (partnerGen === 'f' ? 'ಉತ್ತರಿಸಿದಳು' : 'ಉತ್ತರಿಸಿದನು')
            : when === 'lrt'
              ? (partnerGen === 'f' ? 'ಉತ್ತರಿಸುವಳು' : 'ಉತ್ತರಿಸುವನು')
              : when === 'lot'
                ? 'ಉತ್ತರಿಸಲಿ'
                : when === 'vidhi'
                  ? 'ಉತ್ತರಿಸಬೇಕು'
                  : (partnerGen === 'f' ? 'ಉತ್ತರಿಸುತ್ತಾಳೆ' : 'ಉತ್ತರಿಸುತ್ತಾನೆ')
      return `${pWord} ${w}`
    }
    if (when === 'lot') return `${pWord} ${partnerVerb === 'shru' ? 'கேட்கட்டும்' : 'பதிலளிக்கட்டும்'}`
    if (when === 'vidhi') return `${pWord} ${partnerVerb === 'shru' ? 'கேட்க வேண்டும்' : 'பதிலளிக்க வேண்டும்'}`
    const stem =
      partnerVerb === 'shru'
        ? past ? 'கேட்ட' : when === 'lrt' ? 'கேட்ப' : 'கேட்கிற'
        : past ? 'பதிலளித்த' : when === 'lrt' ? 'பதிலளிப்ப' : 'பதிலளிக்கிற'
    return `${pWord} ${stem}${partnerGen === 'f' ? 'ாள்' : 'ான்'}`
  }
  const vWord = conjugateIndicVerb(lang, partnerVerb, { per: 'p', num: 0, gen: partnerGen }, when)
  return `${pWord} ${vWord}`
}
