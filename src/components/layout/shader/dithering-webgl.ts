import fragmentShader from "./dithering.frag.glsl?raw"
import vertexShader from "./dithering.vert.glsl?raw"

export interface DitheringController {
  setTheme(isDark: boolean): void
  dispose(): void
}

interface DitheringOptions {
  container: HTMLElement
  isDark: boolean
  onFirstFrame?: () => void
  onError?: () => void
}

const MAX_PIXEL_COUNT = 1920 * 1080
const NORMAL_SPEED = 0.45
const SLOW_SPEED = 0.15

const COLORS = {
  dark: {
    back: [12 / 255, 13 / 255, 12 / 255, 1] as const, // #0c0d0c
    front: [51 / 255, 138 / 255, 55 / 255, 48 / 255] as const, // #338a3730
  },
  light: {
    back: [233 / 255, 234 / 255, 227 / 255, 1] as const, // #e9eae3
    front: [51 / 255, 138 / 255, 55 / 255, 128 / 255] as const, // #338a3780
  },
}

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

function createProgram(gl: WebGL2RenderingContext): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertexShader)
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragmentShader)
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs)
    if (fs) gl.deleteShader(fs)
    return null
  }

  const program = gl.createProgram()
  if (!program) {
    gl.deleteShader(vs)
    gl.deleteShader(fs)
    return null
  }

  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  gl.detachShader(program, vs)
  gl.detachShader(program, fs)
  gl.deleteShader(vs)
  gl.deleteShader(fs)

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }

  return program
}

export function mountDitheringShader({
  container,
  isDark,
  onFirstFrame,
  onError,
}: DitheringOptions): DitheringController | null {
  const canvas = document.createElement("canvas")
  canvas.className = "shader-canvas absolute inset-0 block h-full w-full"
  canvas.style.contain = "strict"

  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "default",
    preserveDrawingBuffer: false,
    failIfMajorPerformanceCaveat: true,
  })
  if (!gl) return null

  const program = createProgram(gl)
  if (!program) {
    gl.getExtension("WEBGL_lose_context")?.loseContext()
    return null
  }

  const uTime = gl.getUniformLocation(program, "u_time")
  const uResolution = gl.getUniformLocation(program, "u_resolution")
  const uPixelRatio = gl.getUniformLocation(program, "u_pixelRatio")
  const uOffsetX = gl.getUniformLocation(program, "u_offsetX")
  const uColorBack = gl.getUniformLocation(program, "u_colorBack")
  const uColorFront = gl.getUniformLocation(program, "u_colorFront")

  container.appendChild(canvas)

  const offsetX = (Math.random() * 2 - 1) * 0.2
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
  let reducedMotion = reducedMotionQuery.matches
  let isScrolling = false
  let scrollTimer: number | undefined
  let disposed = false
  let rafId: number | null = null
  let currentFrame = 0
  let lastTime = performance.now()
  let hasDrawn = false
  let renderScale = 1
  let resolutionDirty = true

  let parentWidth = 0
  let parentHeight = 0
  let parentDeviceWidth = 0
  let parentDeviceHeight = 0
  let devicePixelsSupported = false

  gl.useProgram(program)
  gl.uniform1f(uOffsetX, offsetX)

  const applyThemeColors = (dark: boolean) => {
    const palette = dark ? COLORS.dark : COLORS.light
    gl.uniform4fv(uColorBack, palette.back)
    gl.uniform4fv(uColorFront, palette.front)
  }

  applyThemeColors(isDark)

  const getSpeed = () => (reducedMotion || isScrolling ? SLOW_SPEED : NORMAL_SPEED)

  const draw = () => {
    if (disposed || canvas.width === 0 || canvas.height === 0) return

    gl.uniform1f(uTime, currentFrame * 1e-3)
    if (resolutionDirty) {
      gl.uniform2f(uResolution, canvas.width, canvas.height)
      gl.uniform1f(uPixelRatio, renderScale)
      resolutionDirty = false
    }

    gl.drawArrays(gl.TRIANGLES, 0, 3)

    if (!hasDrawn) {
      hasDrawn = true
      onFirstFrame?.()
    }
  }

  const tick = (now: number) => {
    if (disposed) return
    rafId = null

    if (document.hidden) return

    const dt = Math.min(Math.max(0, now - lastTime), 100)
    lastTime = now
    currentFrame += dt * getSpeed()

    draw()
    rafId = requestAnimationFrame(tick)
  }

  const startLoop = () => {
    if (disposed || document.hidden || rafId !== null) return
    lastTime = performance.now()
    rafId = requestAnimationFrame(tick)
  }

  const stopLoop = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
  }

  const handleResize = () => {
    if (disposed) return
    const cssWidth = Math.round(parentWidth || container.clientWidth)
    const cssHeight = Math.round(parentHeight || container.clientHeight)
    if (cssWidth <= 0 || cssHeight <= 0) return

    const dpr = Math.max(1, window.devicePixelRatio || 1)
    const pinchZoom = window.visualViewport?.scale ?? 1
    let targetWidth: number
    let targetHeight: number

    if (devicePixelsSupported && parentDeviceWidth > 0 && parentDeviceHeight > 0) {
      targetWidth = parentDeviceWidth * pinchZoom
      targetHeight = parentDeviceHeight * pinchZoom
    } else {
      const scale = dpr * pinchZoom
      targetWidth = cssWidth * scale
      targetHeight = cssHeight * scale
    }

    const pixelCount = targetWidth * targetHeight
    const clampScale = pixelCount > MAX_PIXEL_COUNT ? Math.sqrt(MAX_PIXEL_COUNT / pixelCount) : 1
    const newWidth = Math.max(1, Math.round(targetWidth * clampScale))
    const newHeight = Math.max(1, Math.round(targetHeight * clampScale))
    const newRenderScale = newWidth / cssWidth

    if (canvas.width !== newWidth || canvas.height !== newHeight || renderScale !== newRenderScale) {
      canvas.width = newWidth
      canvas.height = newHeight
      renderScale = newRenderScale
      resolutionDirty = true
      gl.viewport(0, 0, newWidth, newHeight)
      draw()
    }
  }

  let resizeObserver: ResizeObserver | null = null
  const observeSize = () => {
    resizeObserver?.disconnect()
    resizeObserver = new ResizeObserver(([entry]) => {
      if (entry?.borderBoxSize[0]) {
        const physical = entry.devicePixelContentBoxSize?.[0]
        if (physical !== undefined) {
          devicePixelsSupported = true
          parentDeviceWidth = physical.inlineSize
          parentDeviceHeight = physical.blockSize
        }
        parentWidth = entry.borderBoxSize[0].inlineSize
        parentHeight = entry.borderBoxSize[0].blockSize
      }
      handleResize()
    })
    try {
      resizeObserver.observe(container, { box: "device-pixel-content-box" })
    } catch {
      resizeObserver.observe(container)
    }
  }

  observeSize()
  handleResize()

  let dprMediaQuery: MediaQueryList | null = null
  const watchDpr = () => {
    dprMediaQuery?.removeEventListener("change", onDprChange)
    dprMediaQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`)
    dprMediaQuery.addEventListener("change", onDprChange, { once: true })
  }
  const onDprChange = () => {
    if (!devicePixelsSupported) handleResize()
    watchDpr()
  }
  watchDpr()

  const onVisualViewportResize = () => handleResize()
  window.visualViewport?.addEventListener("resize", onVisualViewportResize)

  const onScroll = () => {
    isScrolling = true
    window.clearTimeout(scrollTimer)
    scrollTimer = window.setTimeout(() => {
      isScrolling = false
    }, 200)
  }
  window.addEventListener("scroll", onScroll, { passive: true })

  const onReducedMotionChange = (event: MediaQueryListEvent) => {
    reducedMotion = event.matches
  }
  reducedMotionQuery.addEventListener("change", onReducedMotionChange)

  const onVisibilityChange = () => {
    if (document.hidden) {
      stopLoop()
    } else {
      startLoop()
    }
  }
  document.addEventListener("visibilitychange", onVisibilityChange)

  const onContextLost = () => {
    stopLoop()
    onError?.()
  }
  canvas.addEventListener("webglcontextlost", onContextLost)

  startLoop()

  return {
    setTheme(dark: boolean) {
      if (disposed) return
      applyThemeColors(dark)
      draw()
    },
    dispose() {
      if (disposed) return
      disposed = true
      stopLoop()
      window.clearTimeout(scrollTimer)
      resizeObserver?.disconnect()
      resizeObserver = null
      dprMediaQuery?.removeEventListener("change", onDprChange)
      dprMediaQuery = null
      window.visualViewport?.removeEventListener("resize", onVisualViewportResize)
      window.removeEventListener("scroll", onScroll)
      reducedMotionQuery.removeEventListener("change", onReducedMotionChange)
      document.removeEventListener("visibilitychange", onVisibilityChange)
      canvas.removeEventListener("webglcontextlost", onContextLost)
      gl.deleteProgram(program)
      gl.getExtension("WEBGL_lose_context")?.loseContext()
      canvas.remove()
    },
  }
}
