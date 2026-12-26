import type { Gender, Num } from '@/lib/grammar'
import type { Lang } from '@/lib/i18n'
import type { StoryPerson, StoryVerbKey, StoryWhen } from './storyData'

export type StoryCopy = {
  heroTitle: string
  heroSub: string
  beginWithA: string
  scrollCue: string
  couple1Labels: Record<'talk' | 'look' | 'fall' | 'catch' | 'eat' | 'give' | 'throw', string>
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
    womanStands: 'Woman · stands',
    womanAsks: 'Woman · asks',
    manSits: 'Man · sits',
    bothLaugh: 'Both · laugh',
    sutrasLine: "Fourteen sounds from Shiva's drum. Panini built his grammar on them.",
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
  },
  te: {
    heroTitle: 'రోజువారీ మాటల్లోనే సంస్కృతం.',
    heroSub: 'పండు రాలడం నుంచి ఉదయం పలకరింపు వరకు — సంస్కృతాన్ని రోజూ మాట్లాడండి.',
    beginWithA: 'अ తో మొదలుపెట్టండి',
    scrollCue: 'చూడడానికి కిందికి స్క్రోల్ చేయండి',
    couple1Labels: {
      talk: 'మాట్లాడు',
      look: 'చూడు',
      fall: 'రాలు',
      catch: 'పట్టు',
      eat: 'తిను',
      give: 'ఇవ్వు',
      throw: 'విసురు',
    },
    womanStands: 'ఆమె · నిలబడింది',
    womanAsks: 'ఆమె · అడుగుతోంది',
    manSits: 'అతను · కూర్చున్నాడు',
    bothLaugh: 'ఇద్దరూ · నవ్వుతున్నారు',
    sutrasLine: 'శివుని డమరుకం నుంచి వచ్చిన పద్నాలుగు ధ్వనులు. పాణిని వ్యాకరణానికి ఇవే పునాది.',
    tapDrum: 'డమరుకం మోగించండి',
    sounding: 'మోగుతోంది…',
    tapAgain: 'మళ్ళీ మోగించండి',
    skip: 'దాటవేయండి',
    adjHappy: 'విశేషణం · ఆనందం',
    adjCalm: 'విశేషణం · శాంతం',
    learnEyebrow: 'నేర్చుకోండి',
    learnTitle: 'సున్నా నుంచి మొదలుపెట్టండి',
    learnBody: 'మొదటి వాక్యం నుంచి రోజువారీ సంభాషణ వరకు ముప్పై చిన్న అడుగులు.',
    learnCta: 'సున్నా నుంచి మొదలుపెట్టండి →',
    practiseEyebrow: 'సాధన',
    practisePrompt: '"నువ్వు తింటావు" కు సరైన చివరి భాగం ఎంచుకోండి:',
    practiseCorrect: 'సరైనది — tvaṃ khādasi (त्वम् खादसि) = నువ్వు తింటావు.',
    practiseWrongI: 'కాదు — -āmi అంటే నేను (aham). -asi ప్రయత్నించండి.',
    practiseWrongHe: 'కాదు — -ati అంటే అతను/ఆమె (saḥ/sā). -asi ప్రయత్నించండి.',
    faq1Q: 'దేవనాగరి చదవడం రావాలా?',
    faq1A: 'అవసరం లేదు. నేర్చుకుంటే మంచిది, ఇక్కడే నేర్చుకోవచ్చు.',
    faq2Q: 'నాకు సంస్కృతం అస్సలు రాదు. మొదలుపెట్టవచ్చా?',
    faq2A: 'తప్పకుండా. సున్నా నుంచి మొదలుపెట్టండి.',
    personSingle: 'నేను',
  },
  kn: {
    heroTitle: 'ನಿತ್ಯದ ಮಾತುಗಳಲ್ಲಿ ಸಂಸ್ಕೃತ.',
    heroSub: 'ಬೀಳುವ ಮಾವಿನಿಂದ ಮುಂಜಾನೆಯ ನಮಸ್ಕಾರದವರೆಗೆ — ದಿನನಿತ್ಯ ಭಾಷೆಯನ್ನು ಬದುಕಿ.',
    beginWithA: 'अ ಇಂದ ಶುರುಮಾಡಿ',
    scrollCue: 'ನೋಡಲು ಕೆಳಗೆ ಸ್ಕ್ರಾಲ್ ಮಾಡಿ',
    couple1Labels: {
      talk: 'ಮಾತಾಡು',
      look: 'ನೋಡು',
      fall: 'ಬೀಳು',
      catch: 'ಹಿಡಿ',
      eat: 'ತಿನ್ನು',
      give: 'ಕೊಡು',
      throw: 'ಎಸೆ',
    },
    womanStands: 'ಅವಳು · ನಿಂತಿದ್ದಾಳೆ',
    womanAsks: 'ಅವಳು · ಕೇಳುತ್ತಿದ್ದಾಳೆ',
    manSits: 'ಅವನು · ಕುಳಿತಿದ್ದಾನೆ',
    bothLaugh: 'ಇಬ್ಬರೂ · ನಗುತ್ತಿದ್ದಾರೆ',
    sutrasLine: 'ಶಿವನ ಡಮರುಗದಿಂದ ಬಂದ ಹದಿನಾಲ್ಕು ಧ್ವನಿಗಳು. ಪಾಣಿನಿ ತನ್ನ ವ್ಯಾಕರಣವನ್ನು ಇವುಗಳ ಮೇಲೆಯೇ ಕಟ್ಟಿದನು.',
    tapDrum: 'ಡಮರುಗ ಬಾರಿಸಿ',
    sounding: 'ಧ್ವನಿಸುತ್ತಿದೆ…',
    tapAgain: 'ಮತ್ತೆ ಬಾರಿಸಿ',
    skip: 'ಬಿಡಿ',
    adjHappy: 'ವಿಶೇಷಣ · ಸಂತೋಷ',
    adjCalm: 'ವಿಶೇಷಣ · ಶಾಂತ',
    learnEyebrow: 'ಕಲಿಯಿರಿ',
    learnTitle: 'ಸೊನ್ನೆಯಿಂದ ಶುರುಮಾಡಿ',
    learnBody: 'ಮೊದಲ ವಾಕ್ಯದಿಂದ ನಿತ್ಯದ ಸಂಭಾಷಣೆಯವರೆಗೆ ಮೂವತ್ತು ಚಿಕ್ಕ ಹೆಜ್ಜೆಗಳು.',
    learnCta: 'ಸೊನ್ನೆಯಿಂದ ಶುರುಮಾಡಿ →',
    practiseEyebrow: 'ಅಭ್ಯಾಸ',
    practisePrompt: '"ನೀನು ತಿನ್ನುತ್ತೀಯಾ" ಗೆ ಸರಿಯಾದ ಕೊನೆಯನ್ನು ಆರಿಸಿ:',
    practiseCorrect: 'ಸರಿ — tvaṃ khādasi (त्वम् खादसि) = ನೀನು ತಿನ್ನುತ್ತೀಯಾ.',
    practiseWrongI: 'ಅಲ್ಲ — -āmi ಎಂದರೆ ನಾನು (aham). -asi ಪ್ರಯತ್ನಿಸಿ.',
    practiseWrongHe: 'ಅಲ್ಲ — -ati ಎಂದರೆ ಅವನು/ಅವಳು (saḥ/sā). -asi ಪ್ರಯತ್ನಿಸಿ.',
    faq1Q: 'ದೇವನಾಗರಿ ಓದಲು ಬರಬೇಕೇ?',
    faq1A: 'ಬೇಡ. ಕಲಿತರೆ ಒಳ್ಳೆಯದು, ಇಲ್ಲೇ ಕಲಿಯಬಹುದು.',
    faq2Q: 'ನನಗೆ ಸಂಸ್ಕೃತವೇ ಬರುವುದಿಲ್ಲ. ಶುರು ಮಾಡಬಹುದೇ?',
    faq2A: 'ಹೌದು. ಸೊನ್ನೆಯಿಂದ ಶುರುಮಾಡಿ.',
    personSingle: 'ನಾನು',
  },
  ta: {
    heroTitle: 'அன்றாடப் பேச்சில் சமஸ்கிருதம்.',
    heroSub: 'விழும் மாம்பழம் முதல் காலை வணக்கம் வரை — தினமும் மொழியை வாழுங்கள்.',
    beginWithA: 'अ-வில் தொடங்குங்கள்',
    scrollCue: 'பார்க்க கீழே உருட்டவும்',
    couple1Labels: {
      talk: 'பேசு',
      look: 'பார்',
      fall: 'விழு',
      catch: 'பிடி',
      eat: 'சாப்பிடு',
      give: 'கொடு',
      throw: 'வீசு',
    },
    womanStands: 'அவள் · நிற்கிறாள்',
    womanAsks: 'அவள் · கேட்கிறாள்',
    manSits: 'அவன் · அமர்ந்திருக்கிறான்',
    bothLaugh: 'இருவரும் · சிரிக்கிறார்கள்',
    sutrasLine: 'சிவனின் உடுக்கையிலிருந்து வந்த பதினான்கு ஒலிகள். பாணினி தன் இலக்கணத்தை இவற்றின் மேல் கட்டினார்.',
    tapDrum: 'உடுக்கையைத் தட்டுங்கள்',
    sounding: 'ஒலிக்கிறது…',
    tapAgain: 'மீண்டும் தட்டுங்கள்',
    skip: 'தாவிச் செல்லவும்',
    adjHappy: 'பெயரடை · மகிழ்ச்சி',
    adjCalm: 'பெயரடை · அமைதி',
    learnEyebrow: 'கற்க',
    learnTitle: 'பூஜ்யத்திலிருந்து தொடங்குங்கள்',
    learnBody: 'முதல் வாக்கியத்திலிருந்து அன்றாட உரையாடல் வரை முப்பது சிறிய படிகள்.',
    learnCta: 'பூஜ்யத்திலிருந்து தொடங்குங்கள் →',
    practiseEyebrow: 'பயிற்சி',
    practisePrompt: '"நீ சாப்பிடுகிறாய்" என்பதற்கான சரியான முடிவைத் தேர்ந்தெடுக்கவும்:',
    practiseCorrect: 'சரி — tvaṃ khādasi (त्वम् खादसि) = நீ சாப்பிடுகிறாய்.',
    practiseWrongI: 'இல்லை — -āmi என்பது நான் (aham). -asi முயற்சி செய்யுங்கள்.',
    practiseWrongHe: 'இல்லை — -ati என்பது அவன்/அவள் (saḥ/sā). -asi முயற்சி செய்யுங்கள்.',
    faq1Q: 'தேவநாகரி படிக்கத் தெரிய வேண்டுமா?',
    faq1A: 'தேவையில்லை. கற்றுக்கொள்வது நல்லது, இங்கேயே கற்றுக்கொள்ளலாம்.',
    faq2Q: 'எனக்கு சமஸ்கிருதம் சுத்தமாகத் தெரியாது. தொடங்கலாமா?',
    faq2A: 'ஆம். பூஜ்யத்திலிருந்து தொடங்குங்கள்.',
    personSingle: 'நான்',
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

// [past, present-non3sg, present-3sg, future]
const VERB_GLOSS_LOC: Record<Lang, Record<StoryVerbKey, [string, string, string, string]>> = {
  en: {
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
  },
  te: {
    khad: ['తిన్నారు', 'తింటున్నారు', 'తింటుంది / తింటాడు', 'తింటారు'],
    pat: ['పడింది', 'పడుతున్నాయి', 'పడుతుంది', 'పడుతుంది'],
    stha: ['నిలబడ్డారు', 'నిలబడ్డారు', 'నిలబడింది', 'నిలబడతారు'],
    pracch: ['అడిగారు', 'అడుగుతున్నారు', 'అడుగుతోంది', 'అడుగుతారు'],
    upavish: ['కూర్చున్నారు', 'కూర్చున్నారు', 'కూర్చున్నాడు', 'కూర్చుంటారు'],
    has: ['నవ్వారు', 'నవ్వుతున్నారు', 'నవ్వుతోంది', 'నవ్వుతారు'],
    da: ['ఇచ్చారు', 'ఇస్తున్నారు', 'ఇస్తోంది', 'ఇస్తారు'],
    grah: ['పట్టుకున్నారు', 'పట్టుకుంటున్నారు', 'పట్టుకుంటోంది', 'పట్టుకుంటారు'],
    vad: ['మాట్లాడారు', 'మాట్లాడుతున్నారు', 'మాట్లాడుతోంది', 'మాట్లాడతారు'],
    drish: ['చూశారు', 'చూస్తున్నారు', 'చూస్తోంది', 'చూస్తారు'],
    kship: ['విసిరారు', 'విసురుతున్నారు', 'విసురుతోంది', 'విసురుతారు'],
  },
  kn: {
    khad: ['ತಿಂದರು', 'ತಿನ್ನುತ್ತಿದ್ದಾರೆ', 'ತಿನ್ನುತ್ತಾಳೆ / ತಿನ್ನುತ್ತಾನೆ', 'ತಿನ್ನುತ್ತಾರೆ'],
    pat: ['ಬಿತ್ತು', 'ಬೀಳುತ್ತಿವೆ', 'ಬೀಳುತ್ತದೆ', 'ಬೀಳುತ್ತದೆ'],
    stha: ['ನಿಂತರು', 'ನಿಂತಿದ್ದಾರೆ', 'ನಿಂತಿದ್ದಾಳೆ', 'ನಿಲ್ಲುತ್ತಾರೆ'],
    pracch: ['ಕೇಳಿದರು', 'ಕೇಳುತ್ತಿದ್ದಾರೆ', 'ಕೇಳುತ್ತಾಳೆ', 'ಕೇಳುತ್ತಾರೆ'],
    upavish: ['ಕುಳಿತರು', 'ಕುಳಿತಿದ್ದಾರೆ', 'ಕುಳಿತಿದ್ದಾನೆ', 'ಕೂರುತ್ತಾರೆ'],
    has: ['ನಕ್ಕರು', 'ನಗುತ್ತಿದ್ದಾರೆ', 'ನಗುತ್ತಾಳೆ', 'ನಗುತ್ತಾರೆ'],
    da: ['ಕೊಟ್ಟರು', 'ಕೊಡುತ್ತಿದ್ದಾರೆ', 'ಕೊಡುತ್ತಾಳೆ', 'ಕೊಡುತ್ತಾರೆ'],
    grah: ['ಹಿಡಿದರು', 'ಹಿಡಿಯುತ್ತಿದ್ದಾರೆ', 'ಹಿಡಿಯುತ್ತಾಳೆ', 'ಹಿಡಿಯುತ್ತಾರೆ'],
    vad: ['ಮಾತಾಡಿದರು', 'ಮಾತಾಡುತ್ತಿದ್ದಾರೆ', 'ಮಾತಾಡುತ್ತಾಳೆ', 'ಮಾತಾಡುತ್ತಾರೆ'],
    drish: ['ನೋಡಿದರು', 'ನೋಡುತ್ತಿದ್ದಾರೆ', 'ನೋಡುತ್ತಾಳೆ', 'ನೋಡುತ್ತಾರೆ'],
    kship: ['ಎಸೆದರು', 'ಎಸೆಯುತ್ತಿದ್ದಾರೆ', 'ಎಸೆಯುತ್ತಾಳೆ', 'ಎಸೆಯುತ್ತಾರೆ'],
  },
  ta: {
    khad: ['சாப்பிட்டார்', 'சாப்பிடுகிறார்கள்', 'சாப்பிடுகிறாள் / சாப்பிடுகிறான்', 'சாப்பிடுவார்'],
    pat: ['விழுந்தது', 'விழுகின்றன', 'விழுகிறது', 'விழும்'],
    stha: ['நின்றார்', 'நிற்கிறார்கள்', 'நிற்கிறாள்', 'நிற்பார்'],
    pracch: ['கேட்டார்', 'கேட்கிறார்கள்', 'கேட்கிறாள்', 'கேட்பார்'],
    upavish: ['அமர்ந்தார்', 'அமர்ந்திருக்கிறார்கள்', 'அமர்ந்திருக்கிறான்', 'அமர்வார்'],
    has: ['சிரித்தார்', 'சிரிக்கிறார்கள்', 'சிரிக்கிறாள்', 'சிரிப்பார்'],
    da: ['கொடுத்தார்', 'கொடுக்கிறார்கள்', 'கொடுக்கிறாள்', 'கொடுப்பார்'],
    grah: ['பிடித்தார்', 'பிடிக்கிறார்கள்', 'பிடிக்கிறாள்', 'பிடிப்பார்'],
    vad: ['பேசினார்', 'பேசுகிறார்கள்', 'பேசுகிறாள்', 'பேசுவார்'],
    drish: ['பார்த்தார்', 'பார்க்கிறார்கள்', 'பார்க்கிறாள்', 'பார்ப்பார்'],
    kship: ['வீசினார்', 'வீசுகிறார்கள்', 'வீசுகிறாள்', 'வீசுவார்'],
  },
}

export const ADJ_GLOSS_LOC: Record<Lang, Record<'happy' | 'calm', [string, string, string]>> = {
  en: {
    happy: ['was happy', 'is happy', 'will be happy'],
    calm: ['was calm', 'is calm', 'will be calm'],
  },
  te: {
    happy: ['సంతోషంగా ఉన్నారు', 'సంతోషంగా ఉంది / ఉన్నాడు', 'సంతోషంగా ఉంటారు'],
    calm: ['శాంతంగా ఉన్నారు', 'శాంతంగా ఉంది / ఉన్నాడు', 'శాంతంగా ఉంటారు'],
  },
  kn: {
    happy: ['ಸಂತೋಷವಾಗಿದ್ದರು', 'ಸಂತೋಷವಾಗಿದ್ದಾಳೆ / ಆಗಿದ್ದಾನೆ', 'ಸಂತೋಷವಾಗಿರುತ್ತಾರೆ'],
    calm: ['ಶಾಂತವಾಗಿದ್ದರು', 'ಶಾಂತವಾಗಿದ್ದಾಳೆ / ಆಗಿದ್ದಾನೆ', 'ಶಾಂತವಾಗಿರುತ್ತಾರೆ'],
  },
  ta: {
    happy: ['மகிழ்ச்சியாக இருந்தார்', 'மகிழ்ச்சியாக இருக்கிறாள் / இருக்கிறான்', 'மகிழ்ச்சியாக இருப்பார்'],
    calm: ['அமைதியாக இருந்தார்', 'அமைதியாக இருக்கிறாள் / இருக்கிறான்', 'அமைதியாக இருப்பார்'],
  },
}

export function localizedStoryGloss(
  lang: Lang,
  verbKey: StoryVerbKey,
  per: StoryPerson,
  num: Num,
  gen: Gender,
  when: StoryWhen,
): string {
  const v = VERB_GLOSS_LOC[lang][verbKey]
  const vWord = when === 'lan' ? v[0] : when === 'lrt' ? v[3] : per === 'p' && num === 0 ? v[2] : v[1]
  if (verbKey === 'pat') {
    return `${MANGO_GLOSS[lang][num]} ${vWord}`
  }
  const pWord = PRONOUN_GLOSS[lang][per][gen][num]
  const line = `${pWord} ${vWord}`
  return lang === 'en' ? line.charAt(0).toUpperCase() + line.slice(1) : line
}
