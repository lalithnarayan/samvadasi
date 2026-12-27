'use client'
import { useEffect, useSyncExternalStore } from 'react'
import Link from 'next/link'

const subscribeReducedMotion = (cb: () => void) => {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}
const getReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const getServerReducedMotion = () => true

/** Last resort when a root layout itself fails: no fonts or styles are guaranteed here. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, getServerReducedMotion)

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <html lang="en">
      <body style={{ margin: 0, background: '#023B63', color: '#F3E4C4', fontFamily: 'system-ui, -apple-system, sans-serif', overflow: 'hidden' }}>
        <main style={{ position: 'relative', minHeight: '100dvh', width: '100%' }}>
          <title>Samvāda</title>
          <img
            src="/story/error-poster.webp"
            alt=""
            aria-hidden="true"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', pointerEvents: 'none' }}
          />
          {!reducedMotion && (
            <video
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              poster="/story/error-poster.webp"
              aria-hidden="true"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', pointerEvents: 'none' }}
            >
              <source src="/story/error.mp4" type="video/mp4" />
            </video>
          )}

          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: '50%',
              zIndex: 10,
              display: 'flex',
              justifyContent: 'center',
              padding: '0 20px',
            }}
          >
            <div
              style={{
                width: '100%',
                maxWidth: 440,
                textAlign: 'center',
                background: 'radial-gradient(ellipse at center, rgba(2,36,62,0.56) 0%, rgba(2,36,62,0.22) 54%, transparent 78%)',
                padding: '16px 20px',
              }}
            >
              <h1 style={{ margin: 0, fontFamily: 'Georgia, "Times New Roman", serif', fontSize: 'clamp(28px, 3.2vw, 40px)', lineHeight: 1.15, fontWeight: 400, color: '#F3E4C4', textShadow: '0 2px 18px rgba(2,20,38,0.85)' }}>
                We&apos;ve hit rough waters.
              </h1>
              <div style={{ marginTop: 16, fontFamily: "'Bradley Hand', 'Segoe Script', 'Apple Chancery', cursive", fontSize: 'clamp(20px, 2vw, 26px)', lineHeight: 1.35, color: 'rgba(243,228,196,0.95)', textShadow: '0 2px 14px rgba(2,20,38,0.9)' }}>
                <p style={{ margin: 0 }}>Something went wrong on our end.</p>
                <p style={{ margin: '4px 0 0' }}>Let&apos;s give it another try.</p>
              </div>
              <div style={{ marginTop: 28, display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'center', justifyContent: 'center' }}>
                <button
                  type="button"
                  onClick={() => (typeof reset === 'function' ? reset() : window.location.reload())}
                  style={{
                    cursor: 'pointer',
                    borderRadius: 6,
                    background: '#D6B46C',
                    color: '#0B0A09',
                    border: 'none',
                    padding: '10px 20px',
                    fontSize: 15,
                    fontWeight: 500,
                  }}
                >
                  Try again
                </button>
                <Link
                  href="/"
                  style={{
                    color: '#F3E4C4',
                    fontSize: 15,
                    fontWeight: 500,
                    textDecoration: 'underline',
                    textUnderlineOffset: 4,
                    textShadow: '0 1px 10px rgba(2,20,38,0.85)',
                  }}
                >
                  Return home
                </Link>
              </div>
            </div>
          </div>

          <footer style={{ position: 'absolute', left: 0, right: 0, bottom: 'clamp(14px, 3vh, 28px)', zIndex: 10, padding: '0 20px', textAlign: 'center', pointerEvents: 'none' }}>
            <p lang="sa" style={{ margin: 0, fontFamily: 'Georgia, serif', fontSize: 13.5, color: 'rgba(243,228,196,0.78)', textShadow: '0 1px 12px rgba(2,20,38,0.9)' }}>
              प्रारब्धमुत्तमजना न परित्यजन्ति। — भर्तृहरिः
            </p>
          </footer>
        </main>
      </body>
    </html>
  )
}
