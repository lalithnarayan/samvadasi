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
 * Full-bleed across both desktop and mobile, with bare typography over the ocean
 * beneath the golden `!` and the Bhartṛhari quotation anchored at the bottom centre.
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
      className="relative min-h-[100dvh] w-full overflow-hidden bg-[#02243D] text-[#F3E4C4] outline-none"
    >
      {/* Static poster base layer */}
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

      {/* Content positioned over the ocean beneath the golden `!` */}
      <div className="absolute inset-x-0 top-[48%] z-10 flex justify-center px-5 md:top-[50%]">
        <div className="relative flex w-full max-w-[440px] flex-col items-center text-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-14 -inset-y-10 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(2,36,62,0.6)_0%,rgba(2,36,62,0.24)_54%,transparent_78%)]"
          />

          <h1 className="m-0 font-sans text-[clamp(26px,2.8vw,36px)] leading-[1.2] font-semibold tracking-[-0.02em] text-[#F3E4C4] [text-shadow:0_2px_18px_rgba(2,20,38,0.85)]">
            We&apos;ve hit rough waters.
          </h1>

          <div className="mt-3 flex flex-col items-center gap-0.5 font-sans text-[clamp(15px,1.25vw,18px)] leading-[1.5] font-normal text-[#F3E4C4]/90 [text-shadow:0_2px_14px_rgba(2,20,38,0.9)]">
            <p className="m-0">Something went wrong on our end.</p>
            <p className="m-0">Let&apos;s give it another try.</p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-6 md:mt-7">
            <button
              type="button"
              onClick={handleRetry}
              className="min-h-[44px] cursor-pointer rounded-[6px] bg-[#D6B46C] px-5 py-2.5 text-[15px] font-medium text-[#0B0A09] transition-colors duration-200 hover:bg-[#e2c483]"
            >
              Try again
            </button>
            <Link
              href={(base || '') + '/' + (query || '')}
              className="inline-flex min-h-[44px] items-center text-[15px] font-medium text-[#F3E4C4] underline decoration-[#F3E4C4]/70 underline-offset-4 transition-colors duration-200 hover:text-white hover:decoration-white [text-shadow:0_1px_10px_rgba(2,20,38,0.85)]"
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
          className="m-0 font-[family-name:var(--font-sk)] text-[12.5px] leading-relaxed text-[#F3E4C4]/78 md:text-[14px] [text-shadow:0_1px_12px_rgba(2,20,38,0.9)]"
        >
          प्रारब्धमुत्तमजना न परित्यजन्ति। — भर्तृहरिः
        </p>
      </footer>
    </main>
  )
}
