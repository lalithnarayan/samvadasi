/**
 * Mouth poses for the "Where the sound is made" diagram (Script trainer).
 * Coordinates are in the diagram's own units: face looking right, lips at x ≈ 345, back of the throat at x ≈ 161.
 */
export type Lips = 'rest' | 'closed' | 'round' | 'spread'
export type Pose = { tongue: string; dy: number; lips: Lips; touch?: [number, number]; near?: [number, number]; lipTeeth?: boolean }
export type Flags = { voiced: boolean; breath: boolean; nasal: boolean }

/**
 * Tongue shapes. Each starts at the root (204,284), runs up the back of the tongue, over the top to the tip,
 * and returns along the rounded underside that rests in the jaw.
 */
const TAIL = 'C293 250 272 274 246 281 C230 285 214 286 204 284 Z'
const TIP = 'C310 214 304 224 294 228'
export const TONGUE: Record<string, string> = {
  rest: `M204 284 C192 268 188 240 192 220 C196 198 214 182 238 180 C264 178 290 192 304 206 ${TIP} ${TAIL}`,
  low: `M204 284 C188 266 180 244 184 226 C190 208 212 200 236 200 C262 200 288 204 304 210 ${TIP} ${TAIL}`,
  velar: `M204 284 C190 262 176 222 180 196 C182 180 190 170 199 168 C216 169 228 188 246 198 C264 206 290 206 304 210 ${TIP} ${TAIL}`,
  palatal: `M204 284 C194 266 192 238 198 216 C206 190 232 164 256 156 C264 153 274 154 280 160 C292 172 300 196 305 208 ${TIP} ${TAIL}`,
  retro: `M204 284 C192 266 188 240 193 220 C198 198 220 186 244 188 C262 190 276 190 284 180 C288 172 292 166 298 166 C304 168 302 180 298 190 C294 204 296 220 294 228 ${TAIL}`,
  tipUp: `M204 284 C192 266 188 240 193 220 C198 198 220 186 244 188 C262 190 278 192 286 185 C290 180 294 176 298 176 C303 178 302 188 298 196 C294 206 296 220 294 228 ${TAIL}`,
  dental: `M204 284 C192 268 188 240 192 220 C196 198 214 184 238 182 C264 180 290 184 304 186 C311 187 315 191 313 197 C311 210 304 222 294 228 ${TAIL}`,
  tipNear: `M204 284 C192 268 188 240 192 220 C196 198 214 186 238 184 C264 182 288 188 300 192 C307 194 310 198 308 204 C308 212 304 222 294 228 ${TAIL}`,
  front: `M204 284 C196 266 196 240 204 220 C214 196 238 172 260 168 C276 166 288 176 296 190 C300 198 304 204 306 208 ${TIP} ${TAIL}`,
  back: `M204 284 C190 264 178 232 182 208 C186 188 200 178 216 178 C240 180 268 196 290 204 C298 206 303 208 306 210 ${TIP} ${TAIL}`,
  midFront: `M204 284 C194 266 192 240 198 222 C208 200 234 184 258 182 C276 181 290 192 298 200 C302 204 304 206 306 208 ${TIP} ${TAIL}`,
  midBack: `M204 284 C190 264 180 236 184 214 C190 196 206 190 222 190 C246 192 272 200 292 205 C300 207 304 208 306 210 ${TIP} ${TAIL}`,
}

export type Place = { key: string; term: string; en: string; pose: Pose; cap: string; tip: string }
export const PLACES: Place[] = [
  { key: 'k', term: 'कण्ठ्य', en: 'Throat', pose: { tongue: 'velar', dy: 0, lips: 'rest', touch: [199, 168] }, cap: 'The back of the tongue lifts and touches the soft palate.', tip: 'Say "skip" and feel where the k sits.' },
  { key: 'c', term: 'तालव्य', en: 'Palate', pose: { tongue: 'palatal', dy: 0, lips: 'rest', touch: [266, 154] }, cap: 'The middle of the tongue presses against the hard palate.', tip: 'Say "church" and hold the first sound.' },
  { key: 'ṭ', term: 'मूर्धन्य', en: 'Curled tip', pose: { tongue: 'retro', dy: 0, lips: 'rest', touch: [298, 165] }, cap: 'The tongue tip curls back and touches the roof just behind the teeth ridge.', tip: 'This is the Indian ṭ and ḍ, deeper than the English t and d.' },
  { key: 't', term: 'दन्त्य', en: 'Teeth', pose: { tongue: 'dental', dy: 0, lips: 'rest', touch: [314, 191] }, cap: 'The tongue tip rests against the back of the upper teeth.', tip: 'Softer than English t. The tip stays at the teeth.' },
  { key: 'p', term: 'ओष्ठ्य', en: 'Lips', pose: { tongue: 'rest', dy: 0, lips: 'closed', touch: [346, 201] }, cap: 'Both lips close, then open with the sound.', tip: 'Hold a hand in front of your mouth: ph and bh puff more than p and b.' },
]
export const ROWS = ['क ख ग घ ङ', 'च छ ज झ ञ', 'ट ठ ड ढ ण', 'त थ द ध न', 'प फ ब भ म'].map((r) => r.split(' '))
export const KINDS: { en: string; f: Flags; note: string }[] = [
  { en: 'plain', f: { voiced: false, breath: false, nasal: false }, note: 'No voice, no puff of air.' },
  { en: 'breathy', f: { voiced: false, breath: true, nasal: false }, note: 'No voice, then a clear puff of air.' },
  { en: 'voiced', f: { voiced: true, breath: false, nasal: false }, note: 'The voice hums at the throat.' },
  { en: 'voiced + breath', f: { voiced: true, breath: true, nasal: false }, note: 'The voice hums, then a puff of air.' },
  { en: 'nasal', f: { voiced: true, breath: false, nasal: true }, note: 'The soft palate drops and the sound goes through the nose.' },
]

export type Other = { d: string; say: string; en: string; pose: Pose; f: Flags; cap: string }
const F = (voiced: boolean, breath = false, nasal = false): Flags => ({ voiced, breath, nasal })
export const VOWELS: Other[] = [
  { d: 'अ', say: 'अ', en: 'a', pose: { tongue: 'low', dy: 12, lips: 'rest' }, f: F(true), cap: 'Jaw open, tongue low and relaxed. Lips neutral.' },
  { d: 'इ', say: 'इ', en: 'i', pose: { tongue: 'front', dy: 2, lips: 'spread', near: [264, 161] }, f: F(true), cap: 'The front of the tongue rises close to the palate. Lips spread.' },
  { d: 'उ', say: 'उ', en: 'u', pose: { tongue: 'back', dy: 2, lips: 'round', near: [208, 172] }, f: F(true), cap: 'The back of the tongue rises. Lips round and push forward.' },
  { d: 'ए', say: 'ए', en: 'e', pose: { tongue: 'midFront', dy: 6, lips: 'spread' }, f: F(true), cap: 'The front of the tongue sits halfway up. Lips slightly spread.' },
  { d: 'ओ', say: 'ओ', en: 'o', pose: { tongue: 'midBack', dy: 6, lips: 'round' }, f: F(true), cap: 'The back of the tongue sits halfway up. Lips round.' },
]
export const OTHERS: Other[] = [
  { d: 'य', say: 'य', en: 'ya', pose: { tongue: 'front', dy: 0, lips: 'rest', near: [264, 161] }, f: F(true), cap: 'Tongue near the palate but not touching: the sound glides.' },
  { d: 'र', say: 'र', en: 'ra', pose: { tongue: 'tipUp', dy: 0, lips: 'rest', near: [298, 170] }, f: F(true), cap: 'The tip lifts toward the ridge behind the teeth and taps or trills.' },
  { d: 'ल', say: 'ल', en: 'la', pose: { tongue: 'dental', dy: 0, lips: 'rest', touch: [314, 191] }, f: F(true), cap: 'The tip touches the teeth and the air escapes around the sides.' },
  { d: 'व', say: 'व', en: 'va', pose: { tongue: 'rest', dy: 0, lips: 'rest', lipTeeth: true, touch: [322, 199] }, f: F(true), cap: 'The lower lip lightly meets the upper teeth, softer than English v.' },
  { d: 'श', say: 'श', en: 'śa', pose: { tongue: 'front', dy: 0, lips: 'rest', near: [264, 161] }, f: F(false, true), cap: 'Air hisses through a narrow gap at the palate, like "sh".' },
  { d: 'ष', say: 'ष', en: 'ṣa', pose: { tongue: 'tipUp', dy: 0, lips: 'rest', near: [298, 170] }, f: F(false, true), cap: 'Air hisses with the tip curled back.' },
  { d: 'स', say: 'स', en: 'sa', pose: { tongue: 'tipNear', dy: 0, lips: 'rest', near: [311, 194] }, f: F(false, true), cap: 'Air hisses through a narrow gap at the teeth, like "s".' },
  { d: 'ह', say: 'ह', en: 'ha', pose: { tongue: 'low', dy: 8, lips: 'rest' }, f: F(true, true), cap: 'A breathy sound from the throat. The mouth stays open.' },
]
export const NASAL: Other[] = [
  { d: 'ँ', say: 'अँ', en: 'anunāsika', pose: { tongue: 'low', dy: 10, lips: 'rest' }, f: F(true, false, true), cap: 'The vowel is spoken through the mouth and the nose together. The soft palate drops.' },
  { d: 'ं', say: 'अं', en: 'anusvāra', pose: { tongue: 'low', dy: 10, lips: 'rest' }, f: F(true, false, true), cap: 'A nasal ending. Before a consonant it matches that consonant’s place, so it can sound like ṅ ñ ṇ n or m.' },
  { d: 'ः', say: 'अः', en: 'visarga', pose: { tongue: 'low', dy: 10, lips: 'rest' }, f: F(false, true), cap: 'A soft h after the vowel. No voice, only breath from the throat.' },
]

/** Marks like ँ ं ः need a letter to sit on. */
export const show = (d: string) => (/^[ँ-ः]$/.test(d) ? `अ${d}` : d)

/** Every text the diagram can play, for the AI voice (scripts/audio/texts.ts). */
export const soundTexts = (): string[] => [...new Set([...ROWS.flat(), ...VOWELS, ...OTHERS, ...NASAL].map((x) => (typeof x === 'string' ? x : x.say)))]

/**
 * An everyday word for each sound, keyed by what the diagram plays. Most start with the sound;
 * ṅ ñ ṇ ṭh and the nasal marks never start a word, so theirs sit inside one.
 */
export const EXAMPLES: Record<string, { w: string; en: string }> = {
  'क': { w: 'कमलम्', en: 'lotus' }, 'ख': { w: 'खगः', en: 'bird' }, 'ग': { w: 'गजः', en: 'elephant' }, 'घ': { w: 'घटः', en: 'pot' }, 'ङ': { w: 'अङ्गम्', en: 'limb' },
  'च': { w: 'चन्द्रः', en: 'moon' }, 'छ': { w: 'छत्रम्', en: 'umbrella' }, 'ज': { w: 'जलम्', en: 'water' }, 'झ': { w: 'झषः', en: 'fish' }, 'ञ': { w: 'पञ्च', en: 'five' },
  'ट': { w: 'टीका', en: 'commentary' }, 'ठ': { w: 'पठति', en: 'reads' }, 'ड': { w: 'डमरुः', en: 'small drum' }, 'ढ': { w: 'ढक्का', en: 'large drum' }, 'ण': { w: 'बाणः', en: 'arrow' },
  'त': { w: 'तरुः', en: 'tree' }, 'थ': { w: 'रथः', en: 'chariot' }, 'द': { w: 'दन्तः', en: 'tooth' }, 'ध': { w: 'धनम्', en: 'wealth' }, 'न': { w: 'नदी', en: 'river' },
  'प': { w: 'पुष्पम्', en: 'flower' }, 'फ': { w: 'फलम्', en: 'fruit' }, 'ब': { w: 'बालः', en: 'boy' }, 'भ': { w: 'भानुः', en: 'sun' }, 'म': { w: 'मधु', en: 'honey' },
  'अ': { w: 'अश्वः', en: 'horse' }, 'इ': { w: 'इन्द्रः', en: 'Indra' }, 'उ': { w: 'उदकम्', en: 'water' }, 'ए': { w: 'एकम्', en: 'one' }, 'ओ': { w: 'ओषधिः', en: 'herb' },
  'य': { w: 'यानम्', en: 'vehicle' }, 'र': { w: 'रामः', en: 'Rāma' }, 'ल': { w: 'लता', en: 'creeper' }, 'व': { w: 'वनम्', en: 'forest' },
  'श': { w: 'शशः', en: 'rabbit' }, 'ष': { w: 'षट्', en: 'six' }, 'स': { w: 'सूर्यः', en: 'sun' }, 'ह': { w: 'हस्तः', en: 'hand' },
  'अँ': { w: 'महाँ असि', en: 'you are great (Ṛgveda)' }, 'अं': { w: 'संस्कृतम्', en: 'Sanskrit' }, 'अः': { w: 'रामः', en: 'Rāma' },
}
/** The letter to pick out inside the example word: the consonant itself, or the mark for अँ अं अः. */
export const exampleMark = (say: string) => (say.length === 2 && say[0] === 'अ' ? say[1] : say)
export const exampleTexts = (): string[] => [...new Set(Object.values(EXAMPLES).map((x) => x.w))]

