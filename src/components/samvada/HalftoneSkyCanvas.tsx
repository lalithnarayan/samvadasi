'use client'
import { useEffect, useRef, type RefObject } from 'react'
import { cn } from '@/lib/utils'

/**
 * Layer 2 — Continuous 60fps halftone-stippled drifting cloud canopy.
 * Reads `scrollProgressRef` directly inside the RAF loop so clouds pan smoothly
 * across the sky as the user scrolls Shot 1 → Shot 5, and never re-initializes
 * when the interface language changes (Layer 4 only).
 */
export function HalftoneSkyCanvas({
  className,
  density = 1,
  scrollProgressRef,
}: {
  className?: string
  density?: number
  scrollProgressRef?: RefObject<number>
}) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.dataset.motion === 'less'

    let raf = 0
    let w = 0
    let h = 0
    let dpr = 1
    let smoothScroll = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = Math.max(1, Math.floor(rect.width * dpr))
      h = Math.max(1, Math.floor(rect.height * dpr))
      canvas.width = w
      canvas.height = h
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    // Layered organic cloud puff noise field shifted continuously by scroll
    const field = (nx: number, ny: number, t: number, pan: number) => {
      const drift = t * 0.011 + pan * 1.35
      const a = Math.sin((nx * 3.1 + drift) + Math.cos(ny * 2.5 - drift * 0.45) * 0.85)
      const b = Math.cos((nx * 5.2 - drift * 0.65) + ny * 3.7)
      const c = Math.sin((nx * 8.1 + ny * 6.2) + drift * 0.8)
      const raw = (a * 0.5 + b * 0.32 + c * 0.18 + 1) * 0.5
      // Concentrate cloud banks across upper-center/right sky, softening gracefully toward bottom
      const skyMask = Math.max(0, 1 - ny * 1.05)
      const bank =
        Math.exp(-Math.pow((nx - 0.62) / 0.46, 2)) * 0.85 +
        Math.exp(-Math.pow((nx - 0.22) / 0.38, 2)) * 0.45
      return raw * skyMask * Math.min(1.05, bank)
    }

    const draw = (ms: number) => {
      const t = ms * 0.001
      const targetScroll = scrollProgressRef?.current ?? 0
      smoothScroll += (targetScroll - smoothScroll) * 0.09

      ctx.clearRect(0, 0, w, h)
      const step = Math.round(9 * dpr)
      const maxR = 2.75 * dpr * density
      ctx.fillStyle = 'rgba(255, 250, 234, 0.38)'

      for (let y = step * 0.5; y < h * 0.9; y += step) {
        const ny = y / h
        const rowShift = (Math.floor(y / step) % 2) * (step * 0.5)
        for (let x = rowShift; x < w; x += step) {
          const nx = x / w
          const v = field(nx, ny, t, smoothScroll)
          if (v > 0.34) {
            const r = Math.min(maxR, ((v - 0.34) / 0.45) * maxR)
            if (r > 0.45 * dpr) {
              ctx.beginPath()
              ctx.arc(x, y, r, 0, Math.PI * 2)
              ctx.fill()
            }
          }
        }
      }
      if (!reduced) raf = requestAnimationFrame(draw)
    }

    draw(0)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [density, scrollProgressRef])

  return <canvas ref={ref} aria-hidden className={cn('pointer-events-none absolute inset-0 size-full', className)} />
}
