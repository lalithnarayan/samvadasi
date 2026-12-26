'use client'

import { useEffect, useRef } from 'react'
import type { PersonId, WhenId } from '@/lib/grammar'

export type GestureState = {
  per: PersonId
  gen: 0 | 1 // 0 = masc (man speaks), 1 = fem (woman speaks)
  nonce: number
}

type Props = {
  /** Continuous scroll progress: 0 = curtain covering right half, 0.58 = man & curtain exited, 1.0 = settled on verandah. */
  progressRef: React.MutableRefObject<number>
  /** Scroll velocity for subtle pear.no-style motion sheen. */
  velocityRef: React.MutableRefObject<number>
  /** Active speaker + person gesture state (interruptible via nonce). */
  gesture: GestureState
  /** Active tense/mood for unified time-of-day color grading across all layers. */
  when: WhenId
  /** Respects user reduced-motion setting (`Aa` menu or OS). */
  reducedMotion: boolean
  /** Asset URLs (cutout WebPs with transparent sky). */
  assets: {
    gardenMantapa: string
    curtainMan: string
    curtainCloth: string
    /** Optional: omit when the garden plate already contains the couple. */
    verandahPair?: string
  }
}

const VERT_SRC = `
attribute vec2 a_pos;
attribute vec2 a_uv;

uniform vec2 u_res;
uniform vec4 u_rect;      // x, y, w, h in normalized [0..1] screen space (top-left origin)
uniform float u_time;
uniform float u_mode;     // 0 = curtain mesh, 1 = figure/verandah mesh
uniform float u_gather;   // 0..1 curtain gather/pleat amount
uniform float u_breeze;   // ambient cloth ripple amplitude
uniform float u_lean;     // subtle gesture/weight lean (-1..1)

varying vec2 v_uv;
varying float v_shade;

void main() {
  vec2 uv = a_uv;
  vec2 pos = a_pos; // 0..1 within rect
  float shade = 1.0;

  if (u_mode < 0.5) {
    // Curtain cloth mesh: top edge (pos.y == 0) pinned to rod; left edge (pos.x == 0) pinned to hand
    float hang = smoothstep(0.0, 0.85, pos.y);
    float pleats = sin(pos.x * (10.0 + u_gather * 18.0) + u_time * 1.1 * hang) * (0.012 + u_gather * 0.025) * hang;
    float breezeWave = sin(pos.y * 5.0 - u_time * 1.9 + pos.x * 3.0) * u_breeze * hang;
    pos.x += (pleats + breezeWave * 0.45);
    pos.y += cos(pos.x * 14.0 + u_gather * 12.0) * 0.008 * u_gather * hang;
    // Self-shadowing in gathered folds
    shade = 0.86 + 0.14 * cos(pos.x * (10.0 + u_gather * 18.0));
  } else {
    // Figure / verandah mesh: subtle wind-blown lower drapery & weight/gesture lean
    float lower = smoothstep(0.32, 0.95, pos.y);
    float upper = 1.0 - smoothstep(0.15, 0.7, pos.y);
    float breezeWave = sin(pos.y * 7.5 - u_time * 2.1 + pos.x * 4.0) * u_breeze * lower;
    pos.x += breezeWave + u_lean * upper * 0.028;
    pos.y += abs(u_lean) * upper * 0.004;
    shade = 0.96 + 0.04 * sin(pos.y * 7.5 - u_time * 2.1);
  }

  vec2 screen = u_rect.xy + pos * u_rect.zw;
  vec2 clip = vec2(screen.x * 2.0 - 1.0, 1.0 - screen.y * 2.0);
  gl_Position = vec4(clip, 0.0, 1.0);
  v_uv = uv;
  v_shade = shade;
}
`

const FRAG_SRC = `
precision mediump float;
uniform sampler2D u_tex;
uniform float u_alpha;
uniform float u_velocity;
uniform float u_highlight; // subtle warm oil-glow on active speaker side
uniform float u_highlightSide; // 0 = left/woman, 1 = right/man
uniform vec3 u_tint;       // unified time-of-day color grading across all layers

varying vec2 v_uv;
varying float v_shade;

void main() {
  // Subtle velocity-coupled horizontal oil-sheen sample (pear.no inspired)
  float blur = clamp(abs(u_velocity) * 0.0028, 0.0, 0.006);
  vec4 c = texture2D(u_tex, v_uv);
  if (blur > 0.0005) {
    vec4 c1 = texture2D(u_tex, v_uv + vec2(blur, 0.0));
    vec4 c2 = texture2D(u_tex, v_uv - vec2(blur, 0.0));
    c = (c * 0.5 + c1 * 0.25 + c2 * 0.25);
  }
  if (c.a < 0.02) discard;

  vec3 col = c.rgb * v_shade * u_tint;

  // Gentle warm rim-light cue when speaker changes (never glossy)
  if (u_highlight > 0.001) {
    float sideMask = u_highlightSide < 0.5
      ? smoothstep(0.68, 0.35, v_uv.x)
      : smoothstep(0.32, 0.65, v_uv.x);
    col += vec3(0.08, 0.055, 0.02) * u_highlight * sideMask;
  }

  gl_FragColor = vec4(col, c.a * u_alpha);
}
`

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type)
  if (!s) return null
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn('[PocStageCanvas] shader error:', gl.getShaderInfoLog(s))
    gl.deleteShader(s)
    return null
  }
  return s
}

function buildGrid(cols: number, rows: number): { verts: Float32Array; indices: Uint16Array } {
  const verts = new Float32Array((cols + 1) * (rows + 1) * 4)
  let ptr = 0
  for (let r = 0; r <= rows; r++) {
    const v = r / rows
    for (let c = 0; c <= cols; c++) {
      const u = c / cols
      verts[ptr++] = u
      verts[ptr++] = v
      verts[ptr++] = u
      verts[ptr++] = v
    }
  }
  const indices = new Uint16Array(cols * rows * 6)
  let iptr = 0
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i0 = r * (cols + 1) + c
      const i1 = i0 + 1
      const i2 = i0 + (cols + 1)
      const i3 = i2 + 1
      indices[iptr++] = i0
      indices[iptr++] = i2
      indices[iptr++] = i1
      indices[iptr++] = i1
      indices[iptr++] = i2
      indices[iptr++] = i3
    }
  }
  return { verts, indices }
}

function loadTexture(gl: WebGLRenderingContext, url: string): Promise<{ tex: WebGLTexture; w: number; h: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      const tex = gl.createTexture()
      if (!tex) return reject(new Error('createTexture failed'))
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      resolve({ tex, w: img.naturalWidth || 1024, h: img.naturalHeight || 1024 })
    }
    img.onerror = () => reject(new Error(`Failed to load ${url}`))
    img.src = url
  })
}

const WHEN_TINT: Record<WhenId, [number, number, number]> = {
  lat: [1.0, 1.0, 1.0],
  kta: [1.12, 0.84, 0.68],
  lan: [0.82, 0.72, 0.88],
  lrt: [1.08, 0.92, 0.78],
  lot: [0.96, 1.02, 0.96],
  vidhi: [0.64, 0.72, 0.92],
}

export function PocStageCanvas({ progressRef, velocityRef, gesture, when, reducedMotion, assets }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const gestureRef = useRef(gesture)
  const whenRef = useRef<WhenId>(when)
  const gestureAnimRef = useRef({ pulse: 0, lean: 0, targetLean: 0, lastNonce: -1 })

  useEffect(() => {
    whenRef.current = when
  }, [when])

  useEffect(() => {
    gestureRef.current = gesture
    const anim = gestureAnimRef.current
    if (anim.lastNonce !== gesture.nonce) {
      anim.lastNonce = gesture.nonce
      // Cancel stale gesture immediately & start fresh directional impulse
      anim.pulse = 1.0
      anim.targetLean =
        gesture.per === 'u' ? (gesture.gen === 1 ? 0.55 : -0.55) :
        gesture.per === 'm' ? (gesture.gen === 1 ? -0.75 : 0.75) :
        gesture.per === 'r' ? (gesture.gen === 1 ? -0.4 : 0.4) :
        0.35
    }
  }, [gesture])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: true })
    if (!gl) return

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC)
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC)
    if (!vs || !fs) return
    const prog = gl.createProgram()
    if (!prog) return
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    gl.useProgram(prog)

    const { verts, indices } = buildGrid(26, 18)
    const vbo = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW)

    const ibo = gl.createBuffer()
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)

    const aPos = gl.getAttribLocation(prog, 'a_pos')
    const aUv = gl.getAttribLocation(prog, 'a_uv')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 16, 0)
    gl.enableVertexAttribArray(aUv)
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 16, 8)

    const uRes = gl.getUniformLocation(prog, 'u_res')
    const uRect = gl.getUniformLocation(prog, 'u_rect')
    const uTime = gl.getUniformLocation(prog, 'u_time')
    const uMode = gl.getUniformLocation(prog, 'u_mode')
    const uGather = gl.getUniformLocation(prog, 'u_gather')
    const uBreeze = gl.getUniformLocation(prog, 'u_breeze')
    const uLean = gl.getUniformLocation(prog, 'u_lean')
    const uAlpha = gl.getUniformLocation(prog, 'u_alpha')
    const uVel = gl.getUniformLocation(prog, 'u_velocity')
    const uHighlight = gl.getUniformLocation(prog, 'u_highlight')
    const uHighlightSide = gl.getUniformLocation(prog, 'u_highlightSide')
    const uTint = gl.getUniformLocation(prog, 'u_tint')

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)

    let destroyed = false
    let loaded: {
      garden?: { tex: WebGLTexture; w: number; h: number }
      man?: { tex: WebGLTexture; w: number; h: number }
      cloth?: { tex: WebGLTexture; w: number; h: number }
      pair?: { tex: WebGLTexture; w: number; h: number }
    } = {}

    Promise.all([
      loadTexture(gl, assets.gardenMantapa).catch(() => undefined),
      loadTexture(gl, assets.curtainMan),
      loadTexture(gl, assets.curtainCloth),
      assets.verandahPair
        ? loadTexture(gl, assets.verandahPair).catch(() => undefined)
        : Promise.resolve(undefined),
    ])
      .then(([garden, man, cloth, pair]) => {
        if (!destroyed) loaded = { garden, man, cloth, pair }
      })
      .catch((err) => console.warn('[PocStageCanvas] texture load warning:', err))

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr))
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      gl.viewport(0, 0, w, h)
      gl.uniform2f(uRes, w, h)
    }
    resize()
    window.addEventListener('resize', resize)

    let raf = 0
    const start = performance.now()

    const drawQuad = (
      tex: WebGLTexture,
      rect: [number, number, number, number],
      mode: number,
      gather: number,
      breeze: number,
      lean: number,
      alpha: number,
      highlight: number,
      highlightSide: number
    ) => {
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.uniform4f(uRect, rect[0], rect[1], rect[2], rect[3])
      gl.uniform1f(uMode, mode)
      gl.uniform1f(uGather, gather)
      gl.uniform1f(uBreeze, breeze)
      gl.uniform1f(uLean, lean)
      gl.uniform1f(uAlpha, alpha)
      gl.uniform1f(uHighlight, highlight)
      gl.uniform1f(uHighlightSide, highlightSide)
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0)
    }

    const frame = (now: number) => {
      if (destroyed) return
      const t = reducedMotion ? 0 : (now - start) * 0.001
      const p = Math.max(0, Math.min(1, progressRef.current))
      const vel = reducedMotion ? 0 : velocityRef.current
      const isMobile = canvas.clientWidth < 768

      // Smoothly decay gesture impulse & lean back to rest
      const anim = gestureAnimRef.current
      anim.lean += (anim.targetLean - anim.lean) * (reducedMotion ? 1 : 0.16)
      anim.targetLean *= reducedMotion ? 0 : 0.93
      anim.pulse *= reducedMotion ? 0 : 0.94

      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform1f(uTime, t)
      gl.uniform1f(uVel, vel)
      const tint = WHEN_TINT[whenRef.current] || WHEN_TINT.lat
      gl.uniform3f(uTint, tint[0], tint[1], tint[2])

      const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight)

      // Diagonal right-to-left unveil: curtain & puller sweep down-left off-screen (0..85%)
      const pull = Math.min(1, p / 0.85)
      const clothW = Math.max(0.44, 0.72 - pull * 0.28)
      const curtainLeft = (isMobile ? 0.24 : 0.36) - pull * (isMobile ? 0.74 : 0.84)
      const curtainTop = -0.02 + pull * 0.16

      // No background setting or couple until 60% scroll / curtain pull
      const showScene = p >= 0.60
      const sceneAlpha = !showScene ? 0 : reducedMotion ? 1 : Math.min(1, (p - 0.60) / 0.12)
      const zoomIn = Math.max(0, (p - 0.60) / 0.40)

      // LAYER 3: GROUND-FLOOR KERALA VERANDAH & GARDEN (hidden until 60%)
      if (showScene && loaded.garden) {
        const gAspect = loaded.garden.w / loaded.garden.h
        // Cover the viewport on both axes (one side is exactly 1, the other overflows),
        // then bottom-anchor so the crop eats sky rather than the terrace floor.
        const zoom = 1 + zoomIn * 0.04
        const gh = Math.max(1, aspect / gAspect) * zoom
        const gw = Math.max(1, gAspect / aspect) * zoom
        const gx = (1 - gw) / 2
        const gy = 1 - gh
        // breeze = 0: the ripple is a cloth effect and warps a painted scene.
        drawQuad(loaded.garden.tex, [gx, gy, gw, gh], 1, 0, 0, 0, sceneAlpha, 0, 0)
      }

      // LAYER 4A: MID-WIDE COUPLE 1 (hidden until 60%)
      if (showScene && loaded.pair) {
        const pairAspect = loaded.pair.w / loaded.pair.h
        const h = (isMobile ? 0.50 : 0.68) + zoomIn * 0.06
        const w = (h * pairAspect) / aspect
        const mobileFocusOffset = isMobile ? (gestureRef.current.gen === 0 ? 0.08 : -0.10) : 0
        const x = (isMobile ? 0.28 + mobileFocusOffset : 0.58) - zoomIn * 0.04
        const y = 1.0 - h - 0.06 // sits cleanly above the bottom Dock
        drawQuad(
          loaded.pair.tex,
          [x, y, w, h],
          1,
          0,
          reducedMotion ? 0 : 0.006,
          anim.lean,
          sceneAlpha,
          anim.pulse,
          gestureRef.current.gen === 0 ? 0 : 1
        )
      }

      // LAYER 4B: DIAGONAL CURTAIN & PULLER (pulls down-left, exits off-screen left as camera zooms in)
      if (loaded.cloth && curtainLeft + clothW > -0.05) {
        drawQuad(
          loaded.cloth.tex,
          [curtainLeft, curtainTop, clothW, 1.05],
          0,
          pull,
          reducedMotion ? 0 : 0.009,
          0,
          1.0,
          0,
          0
        )
      }

      if (loaded.man && curtainLeft + 0.25 > -0.05) {
        const manAspect = loaded.man.w / loaded.man.h
        const h = isMobile ? 0.62 : 0.86
        const w = (h * manAspect) / aspect
        const manX = curtainLeft - w * 0.76
        const manY = 1.0 - h * 0.90 + pull * 0.04
        const weightLean = -pull * 0.52
        if (manX + w > -0.05) {
          drawQuad(
            loaded.man.tex,
            [manX, manY, w, h],
            1,
            0,
            reducedMotion ? 0 : 0.0085,
            weightLean,
            1.0,
            0,
            0
          )
        }
      }

      raf = requestAnimationFrame(frame)
    }

    raf = requestAnimationFrame(frame)
    return () => {
      destroyed = true
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      gl.deleteProgram(prog)
    }
  }, [assets.curtainCloth, assets.curtainMan, assets.gardenMantapa, assets.verandahPair, progressRef, reducedMotion, velocityRef])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
    />
  )
}
