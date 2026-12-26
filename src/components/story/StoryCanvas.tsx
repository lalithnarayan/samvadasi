'use client'
import { useEffect, useRef, useState } from 'react'

export const DEFAULT_FRAME_COUNT = 61

// Module-level decoded image cache so remounting or scrolling back never reloads or flashes blank
const FRAME_CACHE = new Map<string, (HTMLImageElement | null)[]>()
const INFLIGHT = new Set<string>()

function pad3(n: number, max: number) {
  return String(Math.max(1, Math.min(max, n))).padStart(3, '0')
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource & { naturalWidth?: number; naturalHeight?: number; width: number; height: number },
  cw: number,
  ch: number,
  focalX = 0.5,
  focalY = 0.5,
) {
  const iw = img.naturalWidth || img.width
  const ih = img.naturalHeight || img.height
  if (!iw || !ih || !cw || !ch) return
  const scale = Math.max(cw / iw, ch / ih)
  const dw = iw * scale
  const dh = ih * scale
  const dx = (cw - dw) * focalX
  const dy = (ch - dh) * focalY
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, dx, dy, dw, dh)
}

/**
 * Scrubs a 24fps WebP frame sequence onto a high-DPI canvas using pear.no-style
 * power-of-two stride loading (32 -> 16 -> 8 -> 4 -> 2 -> 1) and +/-3 playhead priority.
 */
export function StoryFrameCanvas({
  name,
  progress,
  shouldLoad,
  frameCount = DEFAULT_FRAME_COUNT,
  focalX = 0.5,
  focalY = 0.5,
  alt,
  fallbackSrc,
  onFirstFrame,
}: {
  name:
    | 'top-loop'
    | 'front-loop-1'
    | 'fall'
    | 'give'
    | 'share-to-eat'
    | 'couple-1-eat-loop'
    | 'couple-transition'
    | 'blue-loop'
    | 'pavillion-transition'
    | 'pavillion'
  progress: number
  shouldLoad: boolean
  frameCount?: number
  focalX?: number
  focalY?: number
  alt: string
  fallbackSrc?: string
  onFirstFrame?: () => void
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const fallbackRef = useRef<HTMLImageElement | null>(null)
  const firstFrameFiredRef = useRef(false)
  const [tier, setTier] = useState<'desktop' | 'mobile'>('desktop')
  const [readyCount, setReadyCount] = useState(0)

  useEffect(() => {
    const update = () => setTier(window.innerWidth < 768 ? 'mobile' : 'desktop')
    update()
    window.addEventListener('resize', update, { passive: true })
    return () => window.removeEventListener('resize', update)
  }, [])

  useEffect(() => {
    if (!fallbackSrc) return
    const img = new Image()
    img.src = fallbackSrc
    img.onload = () => {
      fallbackRef.current = img
      setReadyCount((c) => c + 1)
    }
  }, [fallbackSrc])

  // Power-of-two stride loader (32 -> 16 -> 8 -> 4 -> 2 -> 1)
  useEffect(() => {
    if (!shouldLoad || (typeof navigator !== 'undefined' && navigator.webdriver)) return
    let cancelled = false
    const key = `${name}:${tier}`
    let frames = FRAME_CACHE.get(key)
    if (!frames || frames.length !== frameCount) {
      frames = Array(frameCount).fill(null)
      FRAME_CACHE.set(key, frames)
    }

    const loadIndex = (i: number) => {
      if (cancelled || i < 0 || i >= frameCount || frames![i]) return
      const frameKey = `${key}:${i}`
      if (INFLIGHT.has(frameKey)) return
      INFLIGHT.add(frameKey)
      const img = new Image()
      img.decoding = 'async'
      img.src = `/story/frames/${name}/${tier}/${pad3(i + 1, frameCount)}.webp`
      img.onload = () => {
        INFLIGHT.delete(frameKey)
        if (cancelled) return
        const commit = () => {
          if (cancelled) return
          frames![i] = img
          if (!firstFrameFiredRef.current && onFirstFrame) {
            firstFrameFiredRef.current = true
            onFirstFrame()
          }
          setReadyCount((c) => c + 1)
        }
        if (typeof img.decode === 'function') {
          img.decode().then(commit).catch(commit)
        } else {
          commit()
        }
      }
      img.onerror = () => {
        INFLIGHT.delete(frameKey)
      }
    }

    const strides = [32, 16, 8, 4, 2, 1]
    const timers: number[] = []
    strides.forEach((stride, waveIdx) => {
      const t = window.setTimeout(() => {
        if (cancelled) return
        for (let i = 0; i < frameCount; i += stride) loadIndex(i)
      }, waveIdx * 65)
      timers.push(t)
    })

    return () => {
      cancelled = true
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [name, tier, shouldLoad, frameCount, onFirstFrame])

  // Pre-decode +/-3 frames around active playhead immediately when scrubbing
  useEffect(() => {
    if (!shouldLoad) return
    const key = `${name}:${tier}`
    const frames = FRAME_CACHE.get(key)
    if (!frames) return
    const idx = Math.max(0, Math.min(frameCount - 1, Math.round(progress * (frameCount - 1))))
    for (let d = -3; d <= 3; d++) {
      const i = idx + d
      if (i < 0 || i >= frameCount || frames[i]) continue
      const frameKey = `${key}:${i}`
      if (INFLIGHT.has(frameKey)) continue
      INFLIGHT.add(frameKey)
      const img = new Image()
      img.decoding = 'async'
      img.src = `/story/frames/${name}/${tier}/${pad3(i + 1, frameCount)}.webp`
      img.onload = () => {
        INFLIGHT.delete(frameKey)
        const commit = () => {
          frames[i] = img
          setReadyCount((c) => c + 1)
        }
        if (typeof img.decode === 'function') img.decode().then(commit).catch(commit)
        else commit()
      }
      img.onerror = () => INFLIGHT.delete(frameKey)
    }
  }, [name, tier, progress, shouldLoad, frameCount])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const rect = canvas.getBoundingClientRect()
    const w = Math.max(1, Math.round(rect.width * dpr))
    const h = Math.max(1, Math.round(rect.height * dpr))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const frames = FRAME_CACHE.get(`${name}:${tier}`)
    const idx = Math.max(0, Math.min(frameCount - 1, Math.round(progress * (frameCount - 1))))
    let img = frames?.[idx] || null
    if (!img && frames) {
      for (let d = 1; d < frameCount; d++) {
        if (idx - d >= 0 && frames[idx - d]) {
          img = frames[idx - d]
          break
        }
        if (idx + d < frameCount && frames[idx + d]) {
          img = frames[idx + d]
          break
        }
      }
    }
    const drawTarget = img || fallbackRef.current
    if (drawTarget) {
      drawCover(ctx, drawTarget, w, h, focalX, focalY)
    }
  }, [name, tier, progress, readyCount, focalX, focalY, frameCount])

  return <canvas ref={canvasRef} role="img" aria-label={alt} className="block size-full" />
}

/**
 * Golden sound-wave and stardust stream flowing from Shiva's damaru (~46% X, 31% Y)
 * toward sage Panini (~71% X, 60% Y) when "Tap the drum" is active.
 */
export function DamaruStreamCanvas({ active, beat }: { active: boolean; beat: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    const particles = Array.from({ length: 34 }, (_, i) => ({
      phase: i / 34,
      spread: ((i * 37) % 100) / 100 - 0.5,
      size: 1.5 + ((i * 19) % 3),
    }))

    const render = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      const w = Math.max(1, Math.round(rect.width * dpr))
      const h = Math.max(1, Math.round(rect.height * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      ctx.clearRect(0, 0, w, h)
      if (!active) return

      const sx = w * 0.46
      const sy = h * 0.31
      const tx = w * 0.71
      const ty = h * 0.59
      const t = now * 0.001

      for (let r = 0; r < 3; r++) {
        const ringP = (t * 0.65 + r / 3) % 1
        const radius = (12 + ringP * 85) * dpr
        ctx.save()
        ctx.strokeStyle = `rgba(240, 180, 92, ${(1 - ringP) * 0.55})`
        ctx.lineWidth = 1.6 * dpr
        ctx.beginPath()
        ctx.arc(sx, sy, radius, 0, Math.PI * 2)
        ctx.stroke()
        ctx.restore()
      }

      for (const pt of particles) {
        const u = (t * 0.32 + pt.phase) % 1
        const inv = 1 - u
        const cx = (sx + tx) * 0.5
        const cy = Math.min(sy, ty) - h * 0.12 + pt.spread * h * 0.09
        const x = inv * inv * sx + 2 * inv * u * cx + u * u * tx
        const y = inv * inv * sy + 2 * inv * u * cy + u * u * ty
        const alpha = Math.sin(u * Math.PI) * 0.85

        ctx.save()
        ctx.fillStyle = `rgba(255, 224, 150, ${alpha})`
        ctx.shadowColor = 'rgba(240, 122, 87, 0.7)'
        ctx.shadowBlur = 8 * dpr
        ctx.beginPath()
        ctx.arc(x, y, pt.size * dpr, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      raf = window.requestAnimationFrame(render)
    }

    if (active) {
      raf = window.requestAnimationFrame(render)
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [active, beat])

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 z-10 size-full" />
}
