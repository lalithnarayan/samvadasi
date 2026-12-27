'use client'
import { useSyncExternalStore } from 'react'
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
 * Full-screen 404 view backed by the animated Ravi Varma Śakuntalā painting.
 * On desktop, locks the 16:9 coordinate stage so copy sits centered inside the golden `0`.
 * On mobile, frames the full painting cleanly above centered typography without cropping.
 */
export function NotFoundView() {
  const { base, query } = useSamvada()
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, getServerReducedMotion)
  const homeHref = (base || '') + '/' + (query || '')

  return (
    <main
      id="main"
      tabIndex={-1}
      className="relative min-h-[100dvh] w-full overflow-hidden bg-[#0A1816] text-[#F3E4C4] outline-none"
    >
      {/* ── Desktop (md+): 16:9 locked stage so content stays centered inside the golden 0 ── */}
      <div className="relative hidden h-[100dvh] w-full overflow-hidden md:block">
        <div className="absolute top-1/2 left-1/2 h-[max(100dvh,calc(100vw*9/16))] w-[max(100vw,calc(100dvh*16/9))] -translate-x-1/2 -translate-y-1/2">
          <img
            src="/story/404-poster.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-fill"
          />
          {!reducedMotion && (
            <video
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              poster="/story/404-poster.webp"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-fill"
            >
              <source src="/story/404.mp4" type="video/mp4" />
            </video>
          )}

          {/* Content framed inside the empty interior of the golden zero (x: ~49%, y: ~55%) */}
          <div className="absolute top-[55%] left-[49%] z-10 flex w-[13.5%] -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center">
            <h1 className="serif-disp m-0 text-[clamp(16px,1.5vw,24px)] leading-[1.15] font-normal text-[#F3E4C4] [text-shadow:0_2px_14px_rgba(4,12,10,0.9)]">
              Page not found.
            </h1>

            <p className="mt-2 mb-0 font-['Bradley_Hand','Segoe_Script','Apple_Chancery',cursive] text-[clamp(13px,1.15vw,18px)] leading-[1.3] text-[#F3E4C4]/95 [text-shadow:0_2px_12px_rgba(4,12,10,0.92)]">
              Looks like we lost our way.
            </p>

            <Link
              href={homeHref}
              className="mt-4 inline-block rounded-[6px] bg-[#D6B46C] px-4 py-2 text-[clamp(12px,0.95vw,14px)] font-medium text-[#0B0A09] no-underline transition-colors duration-200 hover:bg-[#e2c483]"
            >
              Return home
            </Link>
          </div>
        </div>
      </div>

      {/* ── Mobile (< md): full uncropped painting above centered typography ── */}
      <div className="flex min-h-[100dvh] w-full flex-col justify-between bg-[#0A1816] md:hidden">
        <div className="relative mt-6 aspect-[16/9] w-full overflow-hidden">
          <img
            src="/story/404-poster.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          />
          {!reducedMotion && (
            <video
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              poster="/story/404-poster.webp"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
            >
              <source src="/story/404.mp4" type="video/mp4" />
            </video>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0A1816] to-transparent"
          />
        </div>

        <div className="flex flex-1 flex-col items-center justify-center px-6 pb-12 text-center">
          <h1 className="serif-disp m-0 text-[32px] leading-[1.15] font-normal text-[#F3E4C4]">
            Page not found.
          </h1>
          <p className="mt-3 mb-0 font-['Bradley_Hand','Segoe_Script','Apple_Chancery',cursive] text-[22px] leading-[1.35] text-[#F3E4C4]/95">
            Looks like we lost our way.
          </p>
          <Link
            href={homeHref}
            className="mt-6 inline-block rounded-[6px] bg-[#D6B46C] px-5 py-2.5 text-[15px] font-medium text-[#0B0A09] no-underline transition-colors duration-200 hover:bg-[#e2c483]"
          >
            Return home
          </Link>
        </div>
      </div>
    </main>
  )
}
