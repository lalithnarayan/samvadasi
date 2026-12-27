'use client'
import { ART } from '@/lib/art'

/**
 * Unified Prussian Lapis atmosphere shared by all inner pages: the Ravi Varma
 * veranda scene anchored right and faded into the sky, a halftone cloud bank over
 * it, and a readability scrim so page views stay crisp on top of the art.
 */
export function Background({ plate = ART.heroPair }: { plate?: string }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: 'radial-gradient(circle at 64% 26%, #0A67A3 0%, #015186 58%, #023B63 100%)' }}
    >
      {/* Full-bleed scene — it carries its own sky, so it spans the frame rather than
          sitting in a right-hand column. Desktop only: at phone width the 1.78:1 crop
          would put the figures straight under the copy. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={plate}
        alt=""
        className="bg-plate absolute inset-0 hidden size-full object-cover object-[58%_58%] md:block"
      />

      {/* Scrim: lapis-tinted so the painting's own blue is pulled back toward the brand
          sky, heavier left where copy lives, lighter right where the figures sit. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(2,59,99,0.86) 0%, rgba(2,59,99,0.74) 38%, rgba(2,59,99,0.5) 62%, rgba(2,59,99,0.42) 100%)',
        }}
      />

      <div className="halftone-clouds absolute inset-0 opacity-25" />
    </div>
  )
}
