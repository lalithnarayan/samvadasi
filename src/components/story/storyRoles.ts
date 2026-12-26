import type { ConvModeSelection, StoryVerbKey } from './storyData'
import type { Lang } from '@/lib/i18n'

/** The scene specifies a reading even when the Sanskrit surface form is shared. */
export function finiteRoles(root: StoryVerbKey, mode?: ConvModeSelection) {
  const causative = mode?.family === 'nic'
  const personalCausee = causative && root === 'drish'
  const questioned = causative && root === 'pracch'
  const passiveGloss = mode?.voice === 'karmani' &&
    (!causative || personalCausee || mode.lyutAgent === 'none')
  return { personalCausee, questioned, passiveGloss }
}

const readings = {
  seer: {
    en: 'The person sees the mango.',
    kn: 'ಆ ವ್ಯಕ್ತಿ ಮಾವಿನ ಹಣ್ಣನ್ನು ನೋಡುತ್ತಾರೆ.',
    te: 'ఆ వ్యక్తి మామిడి పండును చూస్తారు.',
    ta: 'அந்த நபர் மாம்பழத்தைப் பார்க்கிறார்.',
  },
  respondent: {
    en: 'The person receives the question.',
    kn: 'ಆ ವ್ಯಕ್ತಿಗೆ ಪ್ರಶ್ನೆ ಕೇಳಲಾಗುತ್ತದೆ.',
    te: 'ఆ వ్యక్తిని ప్రశ్న అడుగుతారు.',
    ta: 'அந்த நபரிடம் கேள்வி கேட்கப்படுகிறது.',
  },
  feeding: {
    en: 'Someone else eats the mango. The basic passive has the same form.',
    kn: 'ಮಾವಿನ ಹಣ್ಣನ್ನು ತಿನ್ನುವವರು ಬೇರೆಯವರು. ಸಾಮಾನ್ಯ ಕರ್ಮಣಿಯಲ್ಲೂ ಇದೇ ರೂಪ.',
    te: 'మామిడి పండును తినేది వేరొకరు. సాధారణ కర్మణిలోనూ ఇదే రూపం.',
    ta: 'மாம்பழத்தை உண்பவர் வேறொருவர். சாதாரண செயப்பாட்டிலும் இதே வடிவம் வரும்.',
  },
  laughed: {
    en: 'Active past participle describing the one who laughed. Uncommon in conversation.',
    kn: 'ನಕ್ಕವರನ್ನು ಸೂಚಿಸುವ ಭೂತಕಾಲದ ಕೃದಂತ. ಮಾತಿನಲ್ಲಿ ಅಪರೂಪ.',
    te: 'నవ్వినవారిని సూచించే భూతకాల కృదంతం. సంభాషణలో అరుదు.',
    ta: 'சிரித்தவரைக் குறிக்கும் இறந்தகாலப் பெயரெச்சம். பேச்சில் அரிது.',
  },
}

export function sceneReading(root: StoryVerbKey, mode: ConvModeSelection, lang: Lang) {
  const { personalCausee, questioned } = finiteRoles(root, mode)
  const id = personalCausee ? 'seer' : questioned ? 'respondent'
    : root === 'khad' && mode.family === 'nic' && mode.voice === 'karmani' ? 'feeding'
    : root === 'has' && mode.krdanta === 'done' ? 'laughed' : undefined
  return id && { id, text: readings[id][lang] }
}


/** The viewing and laughing scenes share one actor and a third-person object. */
export function viewingScene(root: StoryVerbKey, mode?: ConvModeSelection) {
  if (mode?.expr === 'after-seeing' && (root === 'has' || root === 'drish')) return 'after'
  if ((root === 'has' && mode?.expr === 'while-seeing') || (root === 'drish' && mode?.expr === 'while')) return 'while'
}

export function viewedGender(actor: { per: string; gen: string }) {
  return actor.per === 'p' && actor.gen === 'f' ? 'm' : 'f'
}
