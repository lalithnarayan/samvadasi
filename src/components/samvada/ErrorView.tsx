'use client'
import { useEffect, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { useSamvada } from './state'

const subscribeReducedMotion = (cb: () => void) => {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}
const getReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const getServerReducedMotion = () => true

/**
 * Full-screen generic error view backed by the animated Ravi Varma Rāma–Varuṇa painting.
 * Places bare editorial typography directly over the ocean below the golden `!`,
 * with the Bhartṛhari quotation anchored at the bottom centre.
 */
export function ErrorView({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { base, query } = useSamvada()
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, getServerReducedMotion)

  useEffect(() => {
    console.error(error)
  }, [error])

  const handleRetry = () => {
    if (typeof reset === 'function') {
      reset()
    } else {
      window.location.reload()
    }
  }

  return (
    <main
      id="main"
      tabIndex={-1}
      className="relative min-h-[100dvh] w-full overflow-hidden bg-[#023B63] text-[#F3E4C4] outline-none"
    >
      {/* Static poster base layer for instant paint and reduced-motion fallback */}
      <img
        src="/story/error-poster.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Animated Ravi Varma painting (omitted when prefers-reduced-motion is enabled) */}
      {!reducedMotion && (
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster="/story/error-poster.webp"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        >
          <source src="/story/error.mp4" type="video/mp4" />
        </video>
      )}

      {/* Content positioned directly over the ocean, horizontally centred beneath the golden `!` */}
      <div className="absolute inset-x-0 top-[50%] z-10 flex justify-center px-5">
        <div className="relative flex w-full max-w-[440px] flex-col items-center text-center">
          {/* Soft radial gradient fading seamlessly into the painting for contrast */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-14 -inset-y-10 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(2,36,62,0.56)_0%,rgba(2,36,62,0.22)_54%,transparent_78%)]"
          />

          <h1 className="serif-disp m-0 text-[clamp(28px,3.2vw,40px)] leading-[1.15] font-normal text-[#F3E4C4] [text-shadow:0_2px_18px_rgba(2,20,38,0.85)]">
            We&apos;ve hit rough waters.
          </h1>

          <div className="mt-4 flex flex-col items-center gap-1 font-['Bradley_Hand','Segoe_Script','Apple_Chancery',cursive] text-[clamp(20px,2vw,26px)] leading-[1.35] text-[#F3E4C4]/95 [text-shadow:0_2px_14px_rgba(2,20,38,0.9)]">
            <p className="m-0">Something went wrong on our end.</p>
            <p className="m-0">Let&apos;s give it another try.</p>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-6">
            <button
              type="button"
              onClick={handleRetry}
              className="cursor-pointer rounded-[6px] bg-[#D6B46C] px-5 py-2.5 text-[15px] font-medium text-[#0B0A09] transition-colors duration-200 hover:bg-[#e2c483]"
            >
              Try again
            </button>
            <Link
              href={(base || '') + '/' + (query || '')}
              className="text-[15px] font-medium text-[#F3E4C4] underline decoration-[#F3E4C4]/70 underline-offset-4 transition-colors duration-200 hover:text-white hover:decoration-white [text-shadow:0_1px_10px_rgba(2,20,38,0.85)]"
            >
              Return home
            </Link>
          </div>
        </div>
      </div>

      {/* Understated Bhartṛhari quotation anchored at the bottom centre */}
      <footer className="pointer-events-none absolute inset-x-0 bottom-[clamp(14px,3vh,28px)] z-10 px-5 text-center">
        <p
          lang="sa"
          className="m-0 font-[family-name:var(--font-sk)] text-[13px] leading-relaxed text-[#F3E4C4]/78 md:text-[14px] [text-shadow:0_1px_12px_rgba(2,20,38,0.9)]"
        >
          प्रारब्धमुत्तमजना न परित्यजन्ति। — भर्तृहरिः
        </p>
      </footer>
    </main>
  )
}
