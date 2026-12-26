import type { Gender, Num } from '@/lib/grammar'
import type { Lang } from '@/lib/i18n'
import type { StoryPerson, StoryVerbKey, StoryWhen } from './storyData'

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
    practisePrompt: '"ನೀನು ತಿನ್ನುತ್ತೀಯಾ" ಗೆ ಸರಿಯಾದದ್ದನ್ನು ಆರಿಸಿ:',
    practiseCorrect: 'ಸರಿ — tvaṃ khādasi (त्वम् खादसि) = ನೀನು ತಿನ್ನುತ್ತೀಯಾ.',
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

const PRONOUN_GLOSS: Record<Lang, Record<StoryPerson, Record<Gender, [string, string, string]>>> = {
  en: {
    u: { m: ['I', 'we two', 'we'], f: ['I', 'we two', 'we'] },
    m: { m: ['you', 'you two', 'you all'], f: ['you', 'you two', 'you all'] },
    p: { m: ['he', 'they two', 'they'], f: ['she', 'they two', 'they'] },
  },
  te: {
    u: { m: ['నేను', 'మేమిద్దరం', 'మేము'], f: ['నేను', 'మేమిద్దరం', 'మేము'] },
    m: { m: ['నువ్వు', 'మీరిద్దరు', 'మీరు'], f: ['నువ్వు', 'మీరిద్దరు', 'మీరు'] },
    p: { m: ['అతను', 'వారిద్దరు', 'వారు'], f: ['ఆమె', 'వారిద్దరు', 'వారు'] },
  },
  kn: {
    u: { m: ['ನಾನು', 'ನಾವಿಬ್ಬರು', 'ನಾವು'], f: ['ನಾನು', 'ನಾವಿಬ್ಬರು', 'ನಾವು'] },
    m: { m: ['ನೀನು', 'ನೀವಿಬ್ಬರು', 'ನೀವು'], f: ['ನೀನು', 'ನೀವಿಬ್ಬರು', 'ನೀವು'] },
    p: { m: ['ಅವನು', 'ಅವರಿಬ್ಬರು', 'ಅವರು'], f: ['ಅವಳು', 'ಅವರಿಬ್ಬರು', 'ಅವರು'] },
  },
  ta: {
    u: { m: ['நான்', 'நாம் இருவர்', 'நாம்'], f: ['நான்', 'நாம் இருவர்', 'நாம்'] },
    m: { m: ['நீ', 'நீங்கள் இருவர்', 'நீங்கள்'], f: ['நீ', 'நீங்கள் இருவர்', 'நீங்கள்'] },
    p: { m: ['அவன்', 'அவர்கள் இருவர்', 'அவர்கள்'], f: ['அவள்', 'அவர்கள் இருவர்', 'அவர்கள்'] },
  },
}

const MANGO_GLOSS: Record<Lang, [string, string, string]> = {
  en: ['the mango', 'two mangoes', 'mangoes'],
  te: ['మామిడి పండు', 'రెండు మామిడి పండ్లు', 'మామిడి పండ్లు'],
  kn: ['ಮಾವಿನ ಹಣ್ಣು', 'ಎರಡು ಮಾವಿನ ಹಣ್ಣುಗಳು', 'ಮಾವಿನ ಹಣ್ಣುಗಳು'],
  ta: ['மாம்பழம்', 'இரண்டு மாம்பழங்கள்', 'மாம்பழங்கள்'],
}

// 0: 1s (I), 1: 1p (we), 2: 2s (you), 3: 2p (you all), 4: 3sm (he), 5: 3sf (she), 6: 3p (they)
function personSlot(per: StoryPerson, num: Num, gen: Gender): number {
  if (per === 'u') return num === 0 ? 0 : 1
  if (per === 'm') return num === 0 ? 2 : 3
  if (num > 0) return 6
  return gen === 'm' ? 4 : 5
}

const TE_PAST_END = ['ను', 'ం', 'వు', 'రు', 'డు', 'ది', 'రు'] as const
const TE_PRES_END = ['న్నాను', 'న్నాం', 'న్నావు', 'న్నారు', 'న్నాడు', 'ంది', 'న్నారు'] as const
const TE_FUT_END = ['ను', 'ం', 'వు', 'రు', 'డు', 'ంది', 'రు'] as const

type IndicVerbStems = { past: string; pres: string; fut: string; pres3sf?: string; fut3sf?: string }

const TE_VERBS: Record<Exclude<StoryVerbKey, 'pat'>, IndicVerbStems> = {
  khad: { past: 'తిన్నా', pres: 'తింటు', fut: 'తింటా', pres3sf: 'తింటోంది', fut3sf: 'తింటుంది' },
  stha: { past: 'నిలబడ్డా', pres: 'నిలబడుతు', fut: 'నిలబడతా', pres3sf: 'నిలబడుతోంది', fut3sf: 'నిలబడుతుంది' },
  pracch: { past: 'అడిగా', pres: 'అడుగుతు', fut: 'అడుగుతా', pres3sf: 'అడుగుతోంది', fut3sf: 'అడుగుతుంది' },
  upavish: { past: 'కూర్చున్నా', pres: 'కూర్చుంటు', fut: 'కూర్చుంటా', pres3sf: 'కూర్చుంటోంది', fut3sf: 'కూర్చుంటుంది' },
  has: { past: 'నవ్వా', pres: 'నవ్వుతు', fut: 'నవ్వుతా', pres3sf: 'నవ్వుతోంది', fut3sf: 'నవ్వుతుంది' },
  da: { past: 'ఇచ్చా', pres: 'ఇస్తు', fut: 'ఇస్తా', pres3sf: 'ఇస్తోంది', fut3sf: 'ఇస్తుంది' },
  grah: { past: 'పట్టుకున్నా', pres: 'పట్టుకుంటు', fut: 'పట్టుకుంటా', pres3sf: 'పట్టుకుంటోంది', fut3sf: 'పట్టుకుంటుంది' },
  vad: { past: 'మాట్లాడా', pres: 'మాట్లాడుతు', fut: 'మాట్లాడతా', pres3sf: 'మాట్లాడుతోంది', fut3sf: 'మాట్లాడుతుంది' },
  drish: { past: 'చూశా', pres: 'చూస్తు', fut: 'చూస్తా', pres3sf: 'చూస్తోంది', fut3sf: 'చూస్తుంది' },
  kship: { past: 'విసిరా', pres: 'విసురుతు', fut: 'విసురుతా', pres3sf: 'విసురుతోంది', fut3sf: 'విసురుతుంది' },
}

const KN_PAST_END = ['ೆ', 'ೆವು', 'ೆ', 'ಿರಿ', 'ನು', 'ಳು', 'ರು'] as const
const KN_PRES_END = ['ೇನೆ', 'ೇವೆ', 'ೀಯಾ', 'ೀರಿ', 'ಾನೆ', 'ಾಳೆ', 'ಾರೆ'] as const
const KN_VERBS: Record<Exclude<StoryVerbKey, 'pat'>, IndicVerbStems> = {
  khad: { past: 'ತಿಂದ', pres: 'ತಿನ್ನುತ್ತ', fut: 'ತಿನ್ನುವ' },
  stha: { past: 'ನಿಂತ', pres: 'ನಿಲ್ಲುತ್ತ', fut: 'ನಿಲ್ಲುವ' },
  pracch: { past: 'ಕೇಳಿದ', pres: 'ಕೇಳುತ್ತ', fut: 'ಕೇಳುವ' },
  upavish: { past: 'ಕುಳಿತ', pres: 'ಕೂರುತ್ತ', fut: 'ಕೂರುವ' },
  has: { past: 'ನಕ್ಕ', pres: 'ನಗುತ್ತ', fut: 'ನಗುವ' },
  da: { past: 'ಕೊಟ್ಟ', pres: 'ಕೊಡುತ್ತ', fut: 'ಕೊಡುವ' },
  grah: { past: 'ಹಿಡಿದ', pres: 'ಹಿಡಿಯುತ್ತ', fut: 'ಹಿಡಿಯುವ' },
  vad: { past: 'ಮಾತಾಡಿದ', pres: 'ಮಾತಾಡುತ್ತ', fut: 'ಮಾತಾಡುವ' },
  drish: { past: 'ನೋಡಿದ', pres: 'ನೋಡುತ್ತ', fut: 'ನೋಡುವ' },
  kship: { past: 'ಎಸೆದ', pres: 'ಎಸೆಯುತ್ತ', fut: 'ಎಸೆಯುವ' },
}

const TA_END = ['ேன்', 'ோம்', 'ாய்', 'ீர்கள்', 'ான்', 'ாள்', 'ார்கள்'] as const
const TA_VERBS: Record<Exclude<StoryVerbKey, 'pat'>, IndicVerbStems> = {
  khad: { past: 'சாப்பிட்ட', pres: 'சாப்பிடுகிற', fut: 'சாப்பிடுவ' },
  stha: { past: 'நின்ற', pres: 'நிற்கிற', fut: 'நிற்ப' },
  pracch: { past: 'கேட்ட', pres: 'கேட்கிற', fut: 'கேட்ப' },
  upavish: { past: 'அமர்ந்த', pres: 'அமர்கிற', fut: 'அமர்வ' },
  has: { past: 'சிரித்த', pres: 'சிரிக்கிற', fut: 'சிரிப்ப' },
  da: { past: 'கொடுத்த', pres: 'கொடுக்கிற', fut: 'கொடுப்ப' },
  grah: { past: 'பிடித்த', pres: 'பிடிக்கிற', fut: 'பிடிப்ப' },
  vad: { past: 'பேசின', pres: 'பேசுகிற', fut: 'பேசுவ' },
  drish: { past: 'பார்த்த', pres: 'பார்க்கிற', fut: 'பார்ப்ப' },
  kship: { past: 'வீசின', pres: 'வீசுகிற', fut: 'வீசுவ' },
}

const PAT_LOC: Record<Exclude<Lang, 'en'>, { sg: [string, string, string]; pl: [string, string, string] }> = {
  te: { sg: ['పడింది', 'పడుతోంది', 'పడుతుంది'], pl: ['పడ్డాయి', 'పడుతున్నాయి', 'పడతాయి'] },
  kn: { sg: ['ಬಿತ್ತು', 'ಬೀಳುತ್ತಿದೆ', 'ಬೀಳುತ್ತದೆ'], pl: ['ಬಿದ್ದವು', 'ಬೀಳುತ್ತಿವೆ', 'ಬೀಳುತ್ತವೆ'] },
  ta: { sg: ['விழுந்தது', 'விழுகிறது', 'விழும்'], pl: ['விழுந்தன', 'விழுகின்றன', 'விழும்'] },
}

// [past, present-non3sg, present-3sg, future]
const VERB_GLOSS_EN: Record<StoryVerbKey, [string, string, string, string]> = {
  khad: ['ate', 'eat', 'eats', 'will eat'],
  pat: ['fell', 'fall', 'falls', 'will fall'],
  stha: ['stood', 'stand', 'stands', 'will stand'],
  pracch: ['asked', 'ask', 'asks', 'will ask'],
  upavish: ['sat', 'sit', 'sits', 'will sit'],
  has: ['laughed', 'laugh', 'laughs', 'will laugh'],
  da: ['gave', 'give', 'gives', 'will give'],
  grah: ['caught', 'catch', 'catches', 'will catch'],
  vad: ['talked', 'talk', 'talks', 'will talk'],
  drish: ['looked', 'look', 'looks', 'will look'],
  kship: ['threw', 'throw', 'throws', 'will throw'],
}

function conjugateIndicVerb(lang: Exclude<Lang, 'en'>, verbKey: Exclude<StoryVerbKey, 'pat'>, slot: number, when: StoryWhen): string {
  if (lang === 'te') {
    const v = TE_VERBS[verbKey]
    if (when === 'lan') return `${v.past}${TE_PAST_END[slot]}`
    if (when === 'lrt') return slot === 5 && v.fut3sf ? v.fut3sf : `${v.fut}${TE_FUT_END[slot]}`
    return slot === 5 && v.pres3sf ? v.pres3sf : `${v.pres}${TE_PRES_END[slot]}`
  }
  if (lang === 'kn') {
    const v = KN_VERBS[verbKey]
    if (when === 'lan') return `${v.past}${KN_PAST_END[slot]}`
    if (when === 'lrt') return `${v.fut}${KN_PAST_END[slot]}`
    return `${v.pres}${KN_PRES_END[slot]}`
  }
  const v = TA_VERBS[verbKey]
  const stem = when === 'lan' ? v.past : when === 'lrt' ? v.fut : v.pres
  return `${stem}${TA_END[slot]}`
}

export function localizedAdjGloss(
  lang: Lang,
  adjKey: 'happy' | 'calm' | 'joyful' | 'ripe' | 'sweet' | 'full',
  per: StoryPerson,
  num: Num,
  gen: Gender,
  when: StoryWhen,
): string {
  const isMango = adjKey === 'ripe' || adjKey === 'sweet'
  if (lang === 'en') {
    const subj = isMango ? MANGO_GLOSS.en[num] : PRONOUN_GLOSS.en[per][gen][num]
    const cop =
      when === 'lan'
        ? isMango ? (num === 0 ? 'was' : 'were') : (per === 'u' || per === 'p') && num === 0 ? 'was' : 'were'
        : when === 'lrt'
          ? 'will be'
          : isMango ? (num === 0 ? 'is' : 'are') : per === 'u' && num === 0 ? 'am' : per === 'p' && num === 0 ? 'is' : 'are'
    const word = adjKey === 'full' ? 'satisfied' : adjKey
    const line = `${subj} ${cop} ${word}`
    return line.charAt(0).toUpperCase() + line.slice(1)
  }
  const slot = personSlot(per, num, gen)
  const pWord = isMango ? MANGO_GLOSS[lang][num] : PRONOUN_GLOSS[lang][per][gen][num]
  if (lang === 'te') {
    if (isMango) {
      if (adjKey === 'ripe') {
        const w = when === 'lan' ? (num === 0 ? 'పండింది' : 'పండాయి') : when === 'lrt' ? (num === 0 ? 'పండుతుంది' : 'పండుతాయి') : num === 0 ? 'పండింది' : 'పండాయి'
        return `${pWord} ${w}`
      }
      const cop = when === 'lan' ? (num === 0 ? 'ఉంది' : 'ఉన్నాయి') : when === 'lrt' ? (num === 0 ? 'ఉంటుంది' : 'ఉంటాయి') : num === 0 ? 'ఉంది' : 'ఉన్నాయి'
      return `${pWord} తియ్యగా ${cop}`
    }
    const adj = adjKey === 'happy' ? 'సంతోషంగా' : adjKey === 'calm' ? 'శాంతంగా' : adjKey === 'joyful' ? 'ఆనందంగా' : 'తృప్తిగా'
    const cop =
      when === 'lan'
        ? `ఉన్నా${TE_PAST_END[slot]}`
        : when === 'lrt'
          ? slot === 5 ? 'ఉంటుంది' : `ఉంటా${TE_FUT_END[slot]}`
          : slot === 5 ? 'ఉంది' : `ఉ${TE_PRES_END[slot]}`
    return `${pWord} ${adj} ${cop}`
  }
  if (lang === 'kn') {
    if (isMango) {
      const adj = adjKey === 'ripe' ? 'ಹಣ್ಣಾಗಿದೆ' : 'ಸಿಹಿಯಾಗಿದೆ'
      return `${pWord} ${adj}`
    }
    const adj = adjKey === 'happy' ? 'ಸಂತೋಷವಾಗಿ' : adjKey === 'calm' ? 'ಶಾಂತವಾಗಿ' : adjKey === 'joyful' ? 'ಖುಷಿಯಾಗಿ' : 'ತೃಪ್ತಿಯಾಗಿ'
    const cop =
      when === 'lan'
        ? `ಇದ್ದ${KN_PAST_END[slot]}`
        : when === 'lrt'
          ? `ಇರುವ${KN_PAST_END[slot]}`
          : `ಇದ್ದ${KN_PRES_END[slot]}`
    return `${pWord} ${adj}${cop}`
  }
  if (isMango) {
    const adj = adjKey === 'ripe' ? 'பழுத்திருக்கிறது' : 'இனிப்பாக இருக்கிறது'
    return `${pWord} ${adj}`
  }
  const adj = adjKey === 'happy' ? 'மகிழ்ச்சியாக' : adjKey === 'calm' ? 'அமைதியாக' : adjKey === 'joyful' ? 'மகிழ்வாக' : 'திருப்தியாக'
  const stem = when === 'lan' ? 'இருந்த' : when === 'lrt' ? 'இருப்ப' : 'இருக்கிற'
  return `${pWord} ${adj} ${stem}${TA_END[slot]}`
}

function localizedObjectPhrase(lang: Lang, verbKey: StoryVerbKey, per: StoryPerson, gen: Gender): string {
  if (verbKey === 'da') {
    if (lang === 'en') return per === 'u' ? 'to you' : per === 'm' ? 'to me' : gen === 'f' ? 'to him' : 'to her'
    if (lang === 'te') return per === 'u' ? 'నీకు' : per === 'm' ? 'నాకు' : gen === 'f' ? 'అతనికి' : 'ఆమెకు'
    if (lang === 'kn') return per === 'u' ? 'ನಿನಗೆ' : per === 'm' ? 'ನನಗೆ' : gen === 'f' ? 'ಅವನಿಗೆ' : 'ಅವಳಿಗೆ'
    return per === 'u' ? 'உனக்கு' : per === 'm' ? 'எனக்கு' : gen === 'f' ? 'அவனுக்கு' : 'அவளுக்கு'
  }
  if (verbKey === 'grah' || verbKey === 'khad') {
    return lang === 'en' ? 'the mango' : lang === 'te' ? 'మామిడి పండును' : lang === 'kn' ? 'ಮಾವಿನ ಹಣ್ಣನ್ನು' : 'மாம்பழத்தை'
  }
  if (verbKey === 'kship') {
    return lang === 'en' ? 'the seed' : lang === 'te' ? 'విత్తనాన్ని' : lang === 'kn' ? 'ಬೀಜವನ್ನು' : 'விதையை'
  }
  if (verbKey === 'drish' || verbKey === 'pracch') {
    if (lang === 'en') return per === 'u' ? 'you' : per === 'm' ? 'me' : gen === 'f' ? 'him' : 'her'
    if (lang === 'te') return per === 'u' ? 'నిన్ను' : per === 'm' ? 'నన్ను' : gen === 'f' ? 'అతన్ని' : 'ఆమెను'
    if (lang === 'kn') return per === 'u' ? 'ನಿನ್ನನ್ನು' : per === 'm' ? 'ನನ್ನನ್ನು' : gen === 'f' ? 'ಅವನನ್ನು' : 'ಅವಳನ್ನು'
    return per === 'u' ? 'உன்னை' : per === 'm' ? 'என்னை' : gen === 'f' ? 'அவனை' : 'அவளை'
  }
  return ''
}

export function localizedStoryGloss(
  lang: Lang,
  verbKey: StoryVerbKey,
  per: StoryPerson,
  num: Num,
  gen: Gender,
  when: StoryWhen,
): string {
  if (verbKey === 'pat') {
    if (lang === 'en') {
      const v = VERB_GLOSS_EN.pat
      const vWord = when === 'lan' ? v[0] : when === 'lrt' ? v[3] : num === 0 ? v[2] : v[1]
      return `${MANGO_GLOSS.en[num]} ${vWord}`
    }
    const tIdx = when === 'lan' ? 0 : when === 'lrt' ? 2 : 1
    const vWord = num === 0 ? PAT_LOC[lang].sg[tIdx] : PAT_LOC[lang].pl[tIdx]
    return `${MANGO_GLOSS[lang][num]} ${vWord}`
  }
  const pWord = PRONOUN_GLOSS[lang][per][gen][num]
  const objWord = localizedObjectPhrase(lang, verbKey, per, gen)
  if (lang === 'en') {
    const v = VERB_GLOSS_EN[verbKey]
    const vWord = when === 'lan' ? v[0] : when === 'lrt' ? v[3] : per === 'p' && num === 0 ? v[2] : v[1]
    const line = objWord
      ? verbKey === 'da'
        ? `${pWord} ${vWord} ${objWord}`
        : verbKey === 'drish'
          ? `${pWord} ${vWord} at ${objWord}`
          : `${pWord} ${vWord} ${objWord}`
      : `${pWord} ${vWord}`
    return line.charAt(0).toUpperCase() + line.slice(1)
  }
  const vWord = conjugateIndicVerb(lang, verbKey, personSlot(per, num, gen), when)
  return objWord ? `${pWord} ${objWord} ${vWord}` : `${pWord} ${vWord}`
}

export function localizedPairedGloss(
  lang: Lang,
  partnerVerb: 'drish' | 'grah' | 'shru' | 'uttar' | 'has' | 'praise_main',
  partnerGen: Gender,
  when: StoryWhen,
  per: StoryPerson = 'p',
  num: Num = 0,
): string {
  if (partnerVerb === 'praise_main') {
    const pWord = PRONOUN_GLOSS[lang][per][partnerGen][num]
    const obj =
      lang === 'en'
        ? per === 'u' ? 'you' : per === 'm' ? 'me' : partnerGen === 'f' ? 'him' : 'her'
        : lang === 'te'
          ? per === 'u' ? 'నిన్ను' : per === 'm' ? 'నన్ను' : partnerGen === 'f' ? 'అతన్ని' : 'ఆమెను'
          : lang === 'kn'
            ? per === 'u' ? 'ನಿನ್ನನ್ನು' : per === 'm' ? 'ನನ್ನನ್ನು' : partnerGen === 'f' ? 'ಅವನನ್ನು' : 'ಅವಳನ್ನು'
            : per === 'u' ? 'உன்னை' : per === 'm' ? 'என்னை' : partnerGen === 'f' ? 'அவனை' : 'அவளை'
    if (lang === 'en') {
      const v = when === 'lan' ? 'complimented' : when === 'lrt' ? 'will compliment' : per === 'p' && num === 0 ? 'compliments' : 'compliment'
      const line = `${pWord} ${v} ${obj}`
      return line.charAt(0).toUpperCase() + line.slice(1)
    }
    const slot = personSlot(per, num, partnerGen)
    if (lang === 'te') {
      const v = when === 'lan' ? `మెచ్చుకున్నా${TE_PAST_END[slot]}` : when === 'lrt' ? (slot === 5 ? 'మెచ్చుకుంటుంది' : `మెచ్చుకుంటా${TE_FUT_END[slot]}`) : slot === 5 ? 'మెచ్చుకుంటోంది' : `మెచ్చుకుంటు${TE_PRES_END[slot]}`
      return `${pWord} ${obj} ${v}`
    }
    if (lang === 'kn') {
      const v = when === 'lan' ? `ಹೊಗಳಿದ${KN_PAST_END[slot]}` : when === 'lrt' ? `ಹೊಗಳುವ${KN_PAST_END[slot]}` : `ಹೊಗಳುತ್ತ${KN_PRES_END[slot]}`
      return `${pWord} ${obj} ${v}`
    }
    const stem = when === 'lan' ? 'பாராட்டின' : when === 'lrt' ? 'பாராட்டுவ' : 'பாராட்டுகிற'
    return `${pWord} ${obj} ${stem}${TA_END[slot]}`
  }

  const pWord = PRONOUN_GLOSS[lang].p[partnerGen][0]
  if (lang === 'en') {
    const map: Record<'drish' | 'grah' | 'shru' | 'uttar' | 'has', [string, string, string]> = {
      drish: ['watched', 'watches', 'will watch'],
      grah: ['took', 'takes', 'will take'],
      shru: ['listened', 'listens', 'will listen'],
      uttar: ['replied', 'replies', 'will reply'],
      has: ['smiled', 'smiles', 'will smile'],
    }
    const v = map[partnerVerb]
    const vWord = when === 'lan' ? v[0] : when === 'lrt' ? v[2] : v[1]
    return `${pWord} ${vWord}`
  }
  if (partnerVerb === 'shru' || partnerVerb === 'uttar') {
    if (lang === 'te') {
      const w =
        partnerVerb === 'shru'
          ? when === 'lan' ? (partnerGen === 'f' ? 'విన్నది' : 'విన్నాడు') : when === 'lrt' ? (partnerGen === 'f' ? 'వింటుంది' : 'వింటాడు') : partnerGen === 'f' ? 'వింటోంది' : 'వింటున్నాడు'
          : when === 'lan' ? (partnerGen === 'f' ? 'చెప్పింది' : 'చెప్పాడు') : when === 'lrt' ? (partnerGen === 'f' ? 'చెబుతుంది' : 'చెబుతాడు') : partnerGen === 'f' ? 'చెబుతోంది' : 'చెబుతున్నాడు'
      return `${pWord} ${w}`
    }
    if (lang === 'kn') {
      const w =
        partnerVerb === 'shru'
          ? when === 'lan' ? (partnerGen === 'f' ? 'ಆಲಿಸಿದಳು' : 'ಆಲಿಸಿದನು') : when === 'lrt' ? (partnerGen === 'f' ? 'ಆಲಿಸುವಳು' : 'ಆಲಿಸುವನು') : partnerGen === 'f' ? 'ಆಲಿಸುತ್ತಾಳೆ' : 'ಆಲಿಸುತ್ತಾನೆ'
          : when === 'lan' ? (partnerGen === 'f' ? 'ಉತ್ತರಿಸಿದಳು' : 'ಉತ್ತರಿಸಿದನು') : when === 'lrt' ? (partnerGen === 'f' ? 'ಉತ್ತರಿಸುವಳು' : 'ಉತ್ತರಿಸುವನು') : partnerGen === 'f' ? 'ಉತ್ತರಿಸುತ್ತಾಳೆ' : 'ಉತ್ತರಿಸುತ್ತಾನೆ'
      return `${pWord} ${w}`
    }
    const stem =
      partnerVerb === 'shru'
        ? when === 'lan' ? 'கேட்ட' : when === 'lrt' ? 'கேட்ப' : 'கேட்கிற'
        : when === 'lan' ? 'பதிலளித்த' : when === 'lrt' ? 'பதிலளிப்ப' : 'பதிலளிக்கிற'
    return `${pWord} ${stem}${partnerGen === 'f' ? 'ாள்' : 'ான்'}`
  }
  const vWord = conjugateIndicVerb(lang, partnerVerb, personSlot('p', 0, partnerGen), when)
  return `${pWord} ${vWord}`
}
