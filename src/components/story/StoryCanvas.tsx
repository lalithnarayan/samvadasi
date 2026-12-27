'use client'
import { useEffect, useRef, useState, type ComponentProps } from 'react'

export const DEFAULT_FRAME_COUNT = 121
const STORY_FRAME_BASE = (process.env.NEXT_PUBLIC_STORY_CDN_URL || '').replace(/\/$/, '')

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
      img.src = `${STORY_FRAME_BASE}/story/frames/${name}/${tier}/${pad3(i + 1, frameCount)}.webp`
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
    for (let d = -8; d <= 8; d++) {
      const i = idx + d
      if (i < 0 || i >= frameCount || frames[i]) continue
      const frameKey = `${key}:${i}`
      if (INFLIGHT.has(frameKey)) continue
      INFLIGHT.add(frameKey)
      const img = new Image()
      img.decoding = 'async'
      img.src = `${STORY_FRAME_BASE}/story/frames/${name}/${tier}/${pad3(i + 1, frameCount)}.webp`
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
 * Self-contained 60fps loop wrapper around StoryFrameCanvas so idle loops
 * do not trigger 60Hz React re-renders of the entire StoryLanding tree.
 */
export function LoopingStoryCanvas({
  active,
  durationMs = 5000,
  ...props
}: Omit<ComponentProps<typeof StoryFrameCanvas>, 'progress'> & { active: boolean; durationMs?: number }) {
  const [p, setP] = useState(0)

  useEffect(() => {
    if (!active) return
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      setP(((now - start) % durationMs) / durationMs)
      raf = window.requestAnimationFrame(tick)
    }
    raf = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(raf)
  }, [active, durationMs])

  return <StoryFrameCanvas {...props} progress={p} />
}

const SUTRAS_DEVA = [
  'अइउण्', 'ऋऌक्', 'एओङ्', 'ऐऔच्',
  'हयवरट्', 'लण्', 'ञमङणनम्', 'झभञ्',
  'घढधष्', 'जबगडदश्', 'खफछठथचटतव्', 'कपय्',
  'शषसर्', 'हल्',
]

/** Build a 4x4 texture atlas of the 14 Maheshvara Sutras in Devanagari for WebGL quads. */
function buildSutraAtlas(): HTMLCanvasElement {
  const atlas = document.createElement('canvas')
  const cellW = 256
  const cellH = 128
  atlas.width = cellW * 4
  atlas.height = cellH * 4
  const ctx = atlas.getContext('2d')
  if (!ctx) return atlas
  ctx.clearRect(0, 0, atlas.width, atlas.height)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '700 44px "Noto Serif Devanagari", "Kohinoor Devanagari", serif'
  SUTRAS_DEVA.forEach((txt, i) => {
    const col = i % 4
    const row = Math.floor(i / 4)
    const cx = col * cellW + cellW / 2
    const cy = row * cellH + cellH / 2
    ctx.shadowColor = 'rgba(240, 122, 87, 0.95)'
    ctx.shadowBlur = 18
    ctx.fillStyle = '#FFE8B0'
    ctx.fillText(txt, cx, cy)
    ctx.shadowBlur = 0
    ctx.fillStyle = '#FFFAEA'
    ctx.fillText(txt, cx, cy)
  })
  return atlas
}

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type)
  if (!s) return null
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s)
    return null
  }
  return s
}

/**
 * WebGL renderer: golden sound-wave sparks and the 14 Devanagari Maheshvara Sutras
 * emerging from Shiva's damaru (~46% X, 31% Y) and flowing toward sage Panini (~71% X, 59% Y).
 */
export function DamaruStreamCanvas({ active, beat }: { active: boolean; beat: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const beatRef = useRef(beat)
  useEffect(() => {
    beatRef.current = beat
  }, [beat])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true })
    if (!gl) return

    const vsQuad = `
      attribute vec2 a_pos;
      attribute vec2 a_uv;
      uniform vec2 u_res;
      uniform vec2 u_center;
      uniform vec2 u_size;
      uniform float u_rot;
      varying vec2 v_uv;
      void main() {
        float c = cos(u_rot), s = sin(u_rot);
        vec2 p = a_pos * u_size;
        vec2 rot = vec2(p.x * c - p.y * s, p.x * s + p.y * c);
        vec2 px = u_center + rot;
        vec2 clip = (px / u_res) * 2.0 - 1.0;
        gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
        v_uv = a_uv;
      }
    `
    const fsQuad = `
      precision mediump float;
      uniform sampler2D u_tex;
      uniform vec4 u_atlasRect;
      uniform float u_alpha;
      varying vec2 v_uv;
      void main() {
        vec2 uv = u_atlasRect.xy + v_uv * u_atlasRect.zw;
        vec4 tex = texture2D(u_tex, uv);
        gl_FragColor = vec4(tex.rgb * tex.a * u_alpha, tex.a * u_alpha);
      }
    `
    const vsSpark = `
      attribute vec2 a_pos;
      attribute float a_size;
      attribute float a_alpha;
      uniform vec2 u_res;
      varying float v_alpha;
      void main() {
        vec2 clip = (a_pos / u_res) * 2.0 - 1.0;
        gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
        gl_PointSize = a_size;
        v_alpha = a_alpha;
      }
    `
    const fsSpark = `
      precision mediump float;
      varying float v_alpha;
      void main() {
        vec2 d = gl_PointCoord - 0.5;
        float r = length(d) * 2.0;
        float glow = exp(-r * r * 3.5) * step(r, 1.0);
        gl_FragColor = vec4(vec3(1.0, 0.84, 0.52) * glow * v_alpha, glow * v_alpha);
      }
    `

    const makeProg = (vsSrc: string, fsSrc: string) => {
      const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc)
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc)
      if (!vs || !fs) return null
      const p = gl.createProgram()
      if (!p) return null
      gl.attachShader(p, vs)
      gl.attachShader(p, fs)
      gl.linkProgram(p)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null
    }

    const quadProg = makeProg(vsQuad, fsQuad)
    const sparkProg = makeProg(vsSpark, fsSpark)
    if (!quadProg || !sparkProg) return

    const quadBuf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([
        -0.5, -0.5, 0, 0,
         0.5, -0.5, 1, 0,
        -0.5,  0.5, 0, 1,
        -0.5,  0.5, 0, 1,
         0.5, -0.5, 1, 0,
         0.5,  0.5, 1, 1,
      ]),
      gl.STATIC_DRAW,
    )

    const sparkBuf = gl.createBuffer()
    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

    let atlasReady = false
    const uploadAtlas = () => {
      const atlas = buildSutraAtlas()
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas)
      atlasReady = true
    }
    uploadAtlas()
    document.fonts?.ready?.then(uploadAtlas).catch(() => {})

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    const sparks = Array.from({ length: 42 }, (_, i) => ({
      phase: i / 42,
      spread: ((i * 37) % 100) / 100 - 0.5,
      size: 4 + ((i * 19) % 5),
    }))
    const sparkData = new Float32Array(sparks.length * 4)

    let raf = 0
    const render = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      const w = Math.max(1, Math.round(rect.width * dpr))
      const h = Math.max(1, Math.round(rect.height * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      gl.viewport(0, 0, w, h)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      if (!active) return

      const sx = w * 0.46
      const sy = h * 0.31
      const tx = w * 0.71
      const ty = h * 0.59
      const t = now * 0.001

      // 1. Golden spark stream from damaru -> Panini
      for (let i = 0; i < sparks.length; i++) {
        const pt = sparks[i]
        const u = (t * 0.28 + pt.phase) % 1
        const inv = 1 - u
        const cx = (sx + tx) * 0.5
        const cy = Math.min(sy, ty) - h * 0.14 + pt.spread * h * 0.1
        sparkData[i * 4 + 0] = inv * inv * sx + 2 * inv * u * cx + u * u * tx
        sparkData[i * 4 + 1] = inv * inv * sy + 2 * inv * u * cy + u * u * ty
        sparkData[i * 4 + 2] = pt.size * dpr * (0.6 + 0.6 * Math.sin(u * Math.PI))
        sparkData[i * 4 + 3] = Math.sin(u * Math.PI) * 0.9
      }

      gl.useProgram(sparkProg)
      gl.uniform2f(gl.getUniformLocation(sparkProg, 'u_res'), w, h)
      gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuf)
      gl.bufferData(gl.ARRAY_BUFFER, sparkData, gl.DYNAMIC_DRAW)
      const sPos = gl.getAttribLocation(sparkProg, 'a_pos')
      const sSize = gl.getAttribLocation(sparkProg, 'a_size')
      const sAlpha = gl.getAttribLocation(sparkProg, 'a_alpha')
      gl.enableVertexAttribArray(sPos)
      gl.enableVertexAttribArray(sSize)
      gl.enableVertexAttribArray(sAlpha)
      gl.vertexAttribPointer(sPos, 2, gl.FLOAT, false, 16, 0)
      gl.vertexAttribPointer(sSize, 1, gl.FLOAT, false, 16, 8)
      gl.vertexAttribPointer(sAlpha, 1, gl.FLOAT, false, 16, 12)
      gl.drawArrays(gl.POINTS, 0, sparks.length)

      // 2. Flowing Devanagari Maheshvara Sutra glyphs from damaru -> Panini
      if (atlasReady) {
        gl.useProgram(quadProg)
        gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf)
        const qPos = gl.getAttribLocation(quadProg, 'a_pos')
        const qUv = gl.getAttribLocation(quadProg, 'a_uv')
        gl.enableVertexAttribArray(qPos)
        gl.enableVertexAttribArray(qUv)
        gl.vertexAttribPointer(qPos, 2, gl.FLOAT, false, 16, 0)
        gl.vertexAttribPointer(qUv, 2, gl.FLOAT, false, 16, 8)
        gl.uniform2f(gl.getUniformLocation(quadProg, 'u_res'), w, h)
        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, tex)
        gl.uniform1i(gl.getUniformLocation(quadProg, 'u_tex'), 0)

        const activeBeat = beatRef.current
        const visibleCount = activeBeat > 0 ? Math.min(SUTRAS_DEVA.length, activeBeat) : SUTRAS_DEVA.length
        const flowSpeed = activeBeat > 0 ? 0.24 : 0.16
        for (let i = 0; i < visibleCount; i++) {
          const u = (t * flowSpeed + i / SUTRAS_DEVA.length) % 1
          const inv = 1 - u
          const wave = Math.sin(i * 1.7 + t * 1.4) * h * 0.035
          const cx = (sx + tx) * 0.5 + ((i % 3) - 1) * w * 0.025
          const cy = Math.min(sy, ty) - h * 0.14 + wave
          const px = inv * inv * sx + 2 * inv * u * cx + u * u * tx
          const py = inv * inv * sy + 2 * inv * u * cy + u * u * ty
          const scale = (0.55 + Math.sin(u * Math.PI) * 0.65) * dpr
          const col = i % 4
          const row = Math.floor(i / 4)

          gl.uniform2f(gl.getUniformLocation(quadProg, 'u_center'), px, py)
          gl.uniform2f(gl.getUniformLocation(quadProg, 'u_size'), 170 * scale, 85 * scale)
          gl.uniform1f(gl.getUniformLocation(quadProg, 'u_rot'), (0.5 - u) * 0.18 + Math.sin(t + i) * 0.05)
          gl.uniform4f(gl.getUniformLocation(quadProg, 'u_atlasRect'), col * 0.25, row * 0.25, 0.25, 0.25)
          gl.uniform1f(gl.getUniformLocation(quadProg, 'u_alpha'), Math.sin(u * Math.PI) * 0.95)
          gl.drawArrays(gl.TRIANGLES, 0, 6)
        }
      }

      raf = window.requestAnimationFrame(render)
    }

    if (active) {
      raf = window.requestAnimationFrame(render)
    }
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      gl.deleteProgram(quadProg)
      gl.deleteProgram(sparkProg)
      gl.deleteBuffer(quadBuf)
      gl.deleteBuffer(sparkBuf)
      gl.deleteTexture(tex)
    }
  }, [active])

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 z-10 size-full" />
}
