import { playClickSound } from "@/lib/sound"

export interface ParticlesController {
  setIcons(urls: string[]): void
  dispose(): void
}

interface SpriteParticle {
  x: number
  y: number
  vx: number
  vy: number
  angle: number
  vAngle: number
  imageIndex: number
}

const INITIAL_COUNT = 15
const BASE_RADIUS = 22
const BUBBLE_RADIUS = 24
const BASE_OPACITY = 0.8
const BUBBLE_OPACITY = 1
const BUBBLE_DISTANCE = 400
const MOVE_SPEED = 0.5 // CSS px per 60Hz frame (matches tsParticles speed: 1 / diffFactor: 2)
const MAX_ROTATE_SPEED = 5 / 360 // rad per 60Hz frame clockwise (matches tsParticles rotate.animation.speed: 5)
const MAX_PARTICLES = 200
const FRAME_MS = 1000 / 60

const imageCache = new Map<string, Promise<HTMLImageElement | null>>()

function loadImage(url: string): Promise<HTMLImageElement | null> {
  const cached = imageCache.get(url)
  if (cached) return cached

  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image()
    img.decoding = "async"
    img.onload = () => resolve(img)
    img.onerror = () => {
      imageCache.delete(url)
      resolve(null)
    }
    img.src = url
  })

  imageCache.set(url, promise)
  return promise
}

function createParticle(width: number, height: number, imageCount: number, x?: number, y?: number): SpriteParticle {
  const dir = Math.random() * Math.PI * 2
  return {
    x: x ?? Math.random() * width,
    y: y ?? Math.random() * height,
    vx: Math.cos(dir) * MOVE_SPEED,
    vy: Math.sin(dir) * MOVE_SPEED,
    angle: Math.random() * Math.PI * 2,
    vAngle: Math.random() * MAX_ROTATE_SPEED,
    imageIndex: Math.floor(Math.random() * imageCount),
  }
}

function rasterizeSprite(img: HTMLImageElement, dpr: number): HTMLCanvasElement {
  const px = Math.ceil(BUBBLE_RADIUS * 2 * dpr)
  const offscreen = document.createElement("canvas")
  offscreen.width = px
  offscreen.height = px
  const offCtx = offscreen.getContext("2d")
  if (offCtx) {
    offCtx.drawImage(img, 0, 0, px, px)
  }
  return offscreen
}

export function mountParticlesCanvas(container: HTMLElement, initialIcons: string[]): ParticlesController | null {
  const canvas = document.createElement("canvas")
  canvas.id = "particles-canvas"
  canvas.className = "pointer-events-auto fixed inset-0 z-0 m-0 h-full w-full p-0"

  const ctx = canvas.getContext("2d")
  if (!ctx) return null

  container.appendChild(canvas)

  let width = window.innerWidth
  let height = window.innerHeight
  let dpr = Math.max(1, window.devicePixelRatio || 1)
  let images: HTMLImageElement[] = []
  let sprites: HTMLCanvasElement[] = []
  let particles: SpriteParticle[] = []
  let disposed = false
  let loadToken = 0
  let rafId: number | null = null
  let lastTime = performance.now()

  const rebuildSprites = () => {
    sprites = images.map((img) => rasterizeSprite(img, dpr))
  }

  let mouseX = 0
  let mouseY = 0
  let mouseActive = false

  const resize = () => {
    const prevWidth = width
    const prevHeight = height
    const prevDpr = dpr
    width = window.innerWidth
    height = window.innerHeight
    dpr = Math.max(1, window.devicePixelRatio || 1)

    canvas.width = Math.max(1, Math.round(width * dpr))
    canvas.height = Math.max(1, Math.round(height * dpr))
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    if (dpr !== prevDpr && images.length > 0) {
      rebuildSprites()
    }

    if (prevWidth > 0 && prevHeight > 0 && particles.length > 0) {
      const scaleX = width / prevWidth
      const scaleY = height / prevHeight
      for (const p of particles) {
        p.x *= scaleX
        p.y *= scaleY
      }
    }
  }

  resize()

  const drawFrame = (deltaFactor: number) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)
    if (sprites.length === 0 || particles.length === 0) return

    for (const p of particles) {
      p.x += p.vx * deltaFactor
      p.y += p.vy * deltaFactor
      p.angle = (p.angle + p.vAngle * deltaFactor) % (Math.PI * 2)

      // outMode: "out" edge wrap (use BUBBLE_RADIUS so hovered particles don't clip)
      if (p.x - BUBBLE_RADIUS > width) p.x = -BUBBLE_RADIUS
      else if (p.x + BUBBLE_RADIUS < 0) p.x = width + BUBBLE_RADIUS

      if (p.y - BUBBLE_RADIUS > height) p.y = -BUBBLE_RADIUS
      else if (p.y + BUBBLE_RADIUS < 0) p.y = height + BUBBLE_RADIUS

      let radius = BASE_RADIUS
      let opacity = BASE_OPACITY

      if (mouseActive) {
        const dist = Math.hypot(p.x - mouseX, p.y - mouseY)
        if (dist <= BUBBLE_DISTANCE) {
          const ratio = 1 - dist / BUBBLE_DISTANCE
          radius = BASE_RADIUS + (BUBBLE_RADIUS - BASE_RADIUS) * ratio
          opacity = BASE_OPACITY + (BUBBLE_OPACITY - BASE_OPACITY) * ratio
        }
      }

      const sprite = sprites[p.imageIndex % sprites.length]
      if (!sprite) continue

      const diameter = radius * 2
      const cos = Math.cos(p.angle) * dpr
      const sin = Math.sin(p.angle) * dpr
      ctx.globalAlpha = opacity
      ctx.setTransform(cos, sin, -sin, cos, p.x * dpr, p.y * dpr)
      ctx.drawImage(sprite, -radius, -radius, diameter, diameter)
    }
  }

  const tick = (now: number) => {
    if (disposed) return
    rafId = null
    if (document.hidden) return

    const dt = Math.min(Math.max(0, now - lastTime), 100)
    lastTime = now
    drawFrame(dt / FRAME_MS)

    rafId = requestAnimationFrame(tick)
  }

  const startLoop = () => {
    if (disposed || document.hidden || rafId !== null || images.length === 0) return
    lastTime = performance.now()
    rafId = requestAnimationFrame(tick)
  }

  const stopLoop = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
  }

  const setIcons = (urls: string[]) => {
    const token = ++loadToken
    if (urls.length === 0) {
      stopLoop()
      images = []
      sprites = []
      particles = []
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)
      return
    }

    void Promise.all(urls.map(loadImage)).then((loaded) => {
      if (disposed || token !== loadToken) return
      images = loaded.filter((img): img is HTMLImageElement => img !== null)
      if (images.length === 0) {
        stopLoop()
        sprites = []
        particles = []
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.clearRect(0, 0, width, height)
        return
      }

      rebuildSprites()
      particles = Array.from({ length: INITIAL_COUNT }, () => createParticle(width, height, sprites.length))
      drawFrame(0)
      startLoop()
    })
  }

  const onMouseMove = (event: MouseEvent) => {
    mouseX = event.clientX
    mouseY = event.clientY
    mouseActive = true
  }

  const onMouseLeave = () => {
    mouseActive = false
  }

  const onClick = (event: MouseEvent) => {
    if (sprites.length === 0) return
    if (particles.length >= MAX_PARTICLES) {
      particles.shift()
    }
    particles.push(createParticle(width, height, sprites.length, event.clientX, event.clientY))
    playClickSound(0.3)
  }

  const onVisibilityChange = () => {
    if (document.hidden) {
      stopLoop()
    } else {
      startLoop()
    }
  }

  let dprMediaQuery: MediaQueryList | null = null
  const watchDpr = () => {
    dprMediaQuery?.removeEventListener("change", onDprChange)
    dprMediaQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`)
    dprMediaQuery.addEventListener("change", onDprChange, { once: true })
  }
  const onDprChange = () => {
    resize()
    watchDpr()
  }
  watchDpr()

  window.addEventListener("resize", resize, { passive: true })
  window.addEventListener("blur", onMouseLeave)
  canvas.addEventListener("mousemove", onMouseMove, { passive: true })
  canvas.addEventListener("mouseleave", onMouseLeave, { passive: true })
  canvas.addEventListener("click", onClick)
  document.addEventListener("visibilitychange", onVisibilityChange)

  setIcons(initialIcons)

  return {
    setIcons,
    dispose() {
      if (disposed) return
      disposed = true
      loadToken++
      stopLoop()
      dprMediaQuery?.removeEventListener("change", onDprChange)
      dprMediaQuery = null
      window.removeEventListener("resize", resize)
      window.removeEventListener("blur", onMouseLeave)
      canvas.removeEventListener("mousemove", onMouseMove)
      canvas.removeEventListener("mouseleave", onMouseLeave)
      canvas.removeEventListener("click", onClick)
      document.removeEventListener("visibilitychange", onVisibilityChange)
      canvas.remove()
    },
  }
}
