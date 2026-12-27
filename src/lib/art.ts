/**
 * Raja Ravi Varma & archival watercolor art plate manifest (`public/art/`).
 *
 * Uses transparent-sky RGBA cutouts (`*-cutout.webp`) on Layer 3 so Layer 1
 * (Tense-reactive sky tones) and Layer 2 (drifting halftone clouds) remain
 * genuinely visible behind the figures across every tense change.
 *
 * Whenever the owner drops custom ChatGPT plates into `public/art/`
 * (hero-base.webp, hero-pose-1st.webp, hero-pose-2nd.webp, hero-pose-resp.webp,
 * hero-pose-3rd.webp, hero-plural.webp, shot5-banyan.webp), the landing page
 * automatically upgrades to them on the next load with zero code edits.
 */
import type { PersonId, Num } from '@/lib/grammar'

export type HeroPlateKey = 'base' | 'pose-1st' | 'pose-2nd' | 'pose-resp' | 'pose-3rd' | 'plural'

/** Transparent-sky cutouts extracted from the approved concept renders. */
export const ART = {
  /** Full scene (sky baked in, not a cutout): the atmosphere behind the inner pages. */
  verandaGarden: '/art/veranda-garden.webp',
  heroPair: '/art/hero-pair-cutout.webp',
  heroSolo: '/art/hero-solo-cutout.webp',
  shot3Courtyard: '/art/shot3-courtyard.webp',
  shot4Scholar: '/art/shot4-scholar-cutout.webp',
  /** Optional hot-swap targets (used if present in `public/art/`). */
  slots: {
    base: '/art/hero-base.webp',
    'pose-1st': '/art/hero-pose-1st.webp',
    'pose-2nd': '/art/hero-pose-2nd.webp',
    'pose-resp': '/art/hero-pose-resp.webp',
    'pose-3rd': '/art/hero-pose-3rd.webp',
    plural: '/art/hero-plural.webp',
    shot5Banyan: '/art/shot5-banyan.webp',
  },
} as const

/** Desired Hero plate key for the current WHO + HOW MANY selection. */
export function heroPlateKey(per: PersonId, num: Num): HeroPlateKey {
  if (num > 0) return 'plural'
  if (per === 'u') return 'pose-1st'
  if (per === 'm') return 'pose-2nd'
  if (per === 'r') return 'pose-resp'
  return 'pose-3rd'
}

/** Graceful fallback cutout while custom ChatGPT pose plates aren't yet dropped in. */
export function heroFallbackSrc(key: HeroPlateKey): string {
  return key === 'pose-3rd' ? ART.heroSolo : ART.heroPair
}
