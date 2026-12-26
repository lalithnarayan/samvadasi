'use client'

import { useEffect, useRef } from 'react'

type Props = {
  /** Scroll progress [0..1]: 0..0.30 wide, 0.30..0.70 damaru push-in, 0.70..1.0 Panini pan. */
  progressRef: React.MutableRefObject<number>
  /** Scroll velocity for pear.no-style grain/streak sheen. */
  velocityRef: React.MutableRefObject<number>
  /** True while the 5-beat damaru cascade is playing. */
  playing: boolean
  /** Increments on each damaru beat to trigger a fresh acoustic ripple. */
  pulseKey: number
  /** Respects user reduced-motion setting (`Aa` menu or OS). */
  reducedMotion: boolean
}

const VERT_SRC = `
attribute vec2 a_pos;
attribute vec2 a_uv;
varying vec2 v_uv;

void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
  v_uv = a_uv;
}
`

const FRAG_SRC = `
precision mediump float;
uniform sampler2D u_tex;
uniform vec2 u_res;
uniform vec2 u_imgRes;
uniform float u_time;
uniform float u_progress;    // 0..1 scroll progress
uniform float u_velocity;    // scroll velocity
uniform float u_beatPulse;   // 0..1 decaying impulse on each damaru strike
uniform float u_playing;     // 1.0 while cascade active
uniform float u_reduced;

varying vec2 v_uv;

vec2 coverUv(vec2 uv) {
  float screenAspect = u_res.x / max(1.0, u_res.y);
  float imgAspect = u_imgRes.x / max(1.0, u_imgRes.y);
  vec2 scale = vec2(1.0);
  if (screenAspect > imgAspect) {
    scale.y = imgAspect / screenAspect;
  } else {
    scale.x = screenAspect / imgAspect;
  }
  return (uv - 0.5) * scale + 0.5;
}

// Continuous 3-beat camera travel:
// 0.00..0.30: wide mantapa
// 0.30..0.70: push-in to Shiva's damaru (0.44, 0.36)
// 0.70..1.00: pan right to Panini writing (0.64, 0.55)
vec2 cameraUv(vec2 uv, float p) {
  float pushDamaru = smoothstep(0.22, 0.55, p);
  float panPanini = smoothstep(0.62, 0.94, p);

  float zoom = 1.0 + pushDamaru * 0.36 - panPanini * 0.04;
  vec2 target = mix(vec2(0.50, 0.50), vec2(0.45, 0.38), pushDamaru);
  target = mix(target, vec2(0.64, 0.54), panPanini);

  return (uv - 0.5) / zoom + target;
}

void main() {
  vec2 baseUv = cameraUv(coverUv(v_uv), u_progress);
  vec2 uv = baseUv;

  if (u_reduced < 0.5) {
    // 1. Damaru & wrist localized oscillation (0.465, 0.305 in painting)
    vec2 damaruCenter = vec2(0.465, 0.305);
    vec2 dVec = uv - damaruCenter;
    float dDist = length(dVec * vec2(1.4, 1.0));
    float damaruMask = exp(-dDist * dDist * 190.0);
    float twistAmp = (0.002 + u_beatPulse * 0.008) * damaruMask;
    float angle = sin(u_time * 18.0) * twistAmp * 6.0;
    mat2 rot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
    uv = damaruCenter + rot * dVec;

    // 2. Panini's stylus & writing hand micro-motion with natural pause between strokes
    vec2 paniniHand = vec2(0.692, 0.675);
    float pDist = length((uv - paniniHand) * vec2(1.5, 1.0));
    float handMask = exp(-pDist * pDist * 260.0);
    float strokeGate = smoothstep(0.15, 0.55, sin(u_time * 1.4));
    float writeFreq = u_playing > 0.5 ? 11.0 : 5.8;
    vec2 strokeOffset = vec2(
      sin(u_time * writeFreq) * 0.0025,
      cos(u_time * writeFreq * 1.7) * 0.0015
    ) * handMask * strokeGate;
    uv += strokeOffset;

    // 3. Gentle distant palm & lake breeze
    float bgMask = smoothstep(0.55, 0.25, uv.y) * smoothstep(0.28, 0.45, uv.x) * (1.0 - damaruMask);
    uv.x += sin(uv.y * 12.0 + u_time * 1.3) * 0.0008 * bgMask;
  }

  // pear.no-inspired scroll velocity grain/streak dispersion
  float blur = u_reduced < 0.5 ? clamp(abs(u_velocity) * 0.0024, 0.0, 0.0065) : 0.0;
  vec4 tex = texture2D(u_tex, clamp(uv, 0.0, 1.0));
  if (blur > 0.0005) {
    vec4 t1 = texture2D(u_tex, clamp(uv + vec2(blur, 0.0), 0.0, 1.0));
    vec4 t2 = texture2D(u_tex, clamp(uv - vec2(blur, 0.0), 0.0, 1.0));
    tex = tex * 0.5 + t1 * 0.25 + t2 * 0.25;
  }
  vec3 col = tex.rgb;

  // Subtle warm antique-gold acoustic ring expanding from the damaru on each strike
  if (u_reduced < 0.5 && u_beatPulse > 0.01) {
    float r = length((baseUv - vec2(0.465, 0.305)) * vec2(u_imgRes.x / max(1.0, u_imgRes.y), 1.0));
    float ringRadius = (1.0 - u_beatPulse) * 0.34;
    float ring = exp(-pow((r - ringRadius) * 28.0, 2.0)) * u_beatPulse * 0.34;
    col += vec3(0.95, 0.78, 0.42) * ring;
  }

  // Gentle warm incense / oil-lamp haze drifting between the pillars
  if (u_reduced < 0.5) {
    float mist = sin(baseUv.x * 7.0 - u_time * 0.35 + sin(baseUv.y * 5.0 + u_time * 0.2)) * 0.5 + 0.5;
    float mistBand = smoothstep(0.85, 0.35, baseUv.y) * smoothstep(0.10, 0.40, baseUv.y);
    col += vec3(0.035, 0.025, 0.012) * mist * mistBand;
  }

  gl_FragColor = vec4(col, 1.0);
}
`

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type)
  if (!s) return null
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn('[MantapaCanvas] shader error:', gl.getShaderInfoLog(s))
    gl.deleteShader(s)
    return null
  }
  return s
}

export function MantapaCanvas({ progressRef, velocityRef, playing, pulseKey, reducedMotion }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const playingRef = useRef(playing)
  const reducedRef = useRef(reducedMotion)
  const beatPulseRef = useRef(0)

  useEffect(() => {
    playingRef.current = playing
  }, [playing])

  useEffect(() => {
    reducedRef.current = reducedMotion
  }, [reducedMotion])

  useEffect(() => {
    if (!reducedMotion && pulseKey > 0) {
      beatPulseRef.current = 1.0
    }
  }, [pulseKey, reducedMotion])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { alpha: false, antialias: true })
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

    const quad = new Float32Array([
      -1, -1, 0, 1,
       1, -1, 1, 1,
      -1,  1, 0, 0,
       1,  1, 1, 0,
    ])
    const vbo = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
    gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW)

    const aPos = gl.getAttribLocation(prog, 'a_pos')
    const aUv = gl.getAttribLocation(prog, 'a_uv')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 16, 0)
    gl.enableVertexAttribArray(aUv)
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 16, 8)

    const uRes = gl.getUniformLocation(prog, 'u_res')
    const uImgRes = gl.getUniformLocation(prog, 'u_imgRes')
    const uTime = gl.getUniformLocation(prog, 'u_time')
    const uProgress = gl.getUniformLocation(prog, 'u_progress')
    const uVelocity = gl.getUniformLocation(prog, 'u_velocity')
    const uBeatPulse = gl.getUniformLocation(prog, 'u_beatPulse')
    const uPlaying = gl.getUniformLocation(prog, 'u_playing')
    const uReduced = gl.getUniformLocation(prog, 'u_reduced')

    let destroyed = false
    let ready = false
    let imgW = 1408
    let imgH = 768

    const tex = gl.createTexture()
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (destroyed || !tex) return
      imgW = img.naturalWidth || 1408
      imgH = img.naturalHeight || 768
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      ready = true
    }
    img.src = '/art/mantapa-shiva-panini.webp'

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
    const frame = (now: number) => {
      if (destroyed) return
      const t = (now - start) * 0.001
      beatPulseRef.current *= 0.935

      if (ready && tex) {
        gl.bindTexture(gl.TEXTURE_2D, tex)
        gl.uniform2f(uImgRes, imgW, imgH)
        gl.uniform1f(uTime, t)
        gl.uniform1f(uProgress, Math.max(0, Math.min(1, progressRef.current)))
        gl.uniform1f(uVelocity, velocityRef.current)
        gl.uniform1f(uBeatPulse, beatPulseRef.current)
        gl.uniform1f(uPlaying, playingRef.current ? 1.0 : 0.0)
        gl.uniform1f(uReduced, reducedRef.current ? 1.0 : 0.0)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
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
  }, [progressRef, velocityRef])

  return (
    <canvas
      ref={canvasRef}
      aria-label="Animated Raja Ravi Varma painting of Shiva playing the damaru while Panini writes on a palm leaf"
      className="pointer-events-none fixed inset-0 h-full w-full"
    />
  )
}
