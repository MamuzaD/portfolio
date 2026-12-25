import { chromium } from "playwright-core"
import sharp from "sharp"

import {
  CHROME_HEIGHT,
  CONTENT_HEIGHT,
  MATTE_RGB,
  OG_HEIGHT,
  OG_WIDTH,
  WINDOW_HEIGHT,
  WINDOW_PAD_TOP,
  WINDOW_PAD_X,
  WINDOW_RADIUS,
  WINDOW_WIDTH,
} from "../src/lib/og/constants.ts"

import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { createServer } from "node:http"
import { extname, join, resolve } from "node:path"

const DIST_DIR = resolve(process.cwd(), "dist/client")

const GIRAFFE_URL = "https://em-content.zobj.net/source/apple/391/giraffe_1f992.png"
const GAME_COVERS = [
  "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1593500/hero_capsule.jpg", // God of War
  "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/292030/hero_capsule.jpg", // The Witcher 3
  "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1817070/hero_capsule.jpg", // Marvel's Spider-Man Remastered
  "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1888930/hero_capsule.jpg", // The Last of Us Part I
]
const FELLOWSHIP_POSTER = "https://image.tmdb.org/t/p/w342/6oom5QYQ2yQTMJIbnvbkBL9cHo6.jpg"

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".json": "application/json",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
}

function startStaticServer(rootDir: string): Promise<{ url: string; close: () => Promise<void> }> {
  const safeRoot = resolve(rootDir)
  return new Promise((resolvePromise) => {
    const server = createServer((req, res) => {
      try {
        const rawPath = (req.url ?? "/").split("?")[0]
        const decoded = decodeURIComponent(rawPath)
        let filePath = resolve(safeRoot, decoded === "/" ? "index.html" : decoded.replace(/^\/+/, ""))
        if (!filePath.startsWith(`${safeRoot}/`) && filePath !== safeRoot) {
          res.writeHead(403)
          res.end("Forbidden")
          return
        }
        if (existsSync(filePath) && statSync(filePath).isDirectory()) {
          filePath = join(filePath, "index.html")
        }
        if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
          res.writeHead(404)
          res.end("Not found")
          return
        }
        const ext = extname(filePath)
        res.writeHead(200, { "Content-Type": MIME_TYPES[ext] ?? "application/octet-stream" })
        res.end(readFileSync(filePath))
      } catch {
        res.writeHead(500)
        res.end("Internal server error")
      }
    })
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address()
      const port = typeof addr === "object" && addr ? addr.port : 4399
      resolvePromise({
        url: `http://127.0.0.1:${port}/`,
        close: () => new Promise((done) => server.close(() => done())),
      })
    })
  })
}

async function frameScreenshot(rawPng: Buffer): Promise<Buffer> {
  const resized = await sharp(rawPng)
    .resize(WINDOW_WIDTH, CONTENT_HEIGHT, { fit: "cover", position: "top" })
    .png()
    .toBuffer()

  const chromeSvg = Buffer.from(
    `<svg width="${WINDOW_WIDTH}" height="${CHROME_HEIGHT}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${WINDOW_WIDTH}" height="${CHROME_HEIGHT}" fill="#171717"/>
      <line x1="0" y1="${CHROME_HEIGHT - 0.5}" x2="${WINDOW_WIDTH}" y2="${CHROME_HEIGHT - 0.5}" stroke="rgba(255,255,255,0.07)" stroke-width="1"/>
      <circle cx="18" cy="${CHROME_HEIGHT / 2}" r="5.5" fill="#ff5f56"/>
      <circle cx="36" cy="${CHROME_HEIGHT / 2}" r="5.5" fill="#ffbd2e"/>
      <circle cx="54" cy="${CHROME_HEIGHT / 2}" r="5.5" fill="#27c93f"/>
      <rect x="${Math.round((WINDOW_WIDTH - 280) / 2)}" y="7" width="280" height="22" rx="6" fill="#232323" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
      <text x="${Math.round(WINDOW_WIDTH / 2)}" y="22" text-anchor="middle" font-family="ui-sans-serif, system-ui, -apple-system, sans-serif" font-size="11.5" font-weight="500" fill="#a3a3a3">danielmamuza.com</text>
    </svg>`
  )

  const windowContent = await sharp({
    create: {
      width: WINDOW_WIDTH,
      height: WINDOW_HEIGHT,
      channels: 4,
      background: { r: 11, g: 11, b: 11, alpha: 1 },
    },
  })
    .composite([
      { input: chromeSvg, left: 0, top: 0 },
      { input: resized, left: 0, top: CHROME_HEIGHT },
    ])
    .png()
    .toBuffer()

  const maskSvg = Buffer.from(
    `<svg width="${WINDOW_WIDTH}" height="${WINDOW_HEIGHT}" xmlns="http://www.w3.org/2000/svg">
      <path d="M ${WINDOW_RADIUS},0 L ${WINDOW_WIDTH - WINDOW_RADIUS},0 Q ${WINDOW_WIDTH},0 ${WINDOW_WIDTH},${WINDOW_RADIUS} L ${WINDOW_WIDTH},${WINDOW_HEIGHT} L 0,${WINDOW_HEIGHT} L 0,${WINDOW_RADIUS} Q 0,0 ${WINDOW_RADIUS},0 Z" fill="#fff"/>
    </svg>`
  )

  const rounded = await sharp(windowContent)
    .composite([{ input: maskSvg, blend: "dest-in" }])
    .png()
    .toBuffer()

  const shadowAndBorderSvg = Buffer.from(
    `<svg width="${OG_WIDTH}" height="${OG_HEIGHT}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="winShadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="14" stdDeviation="24" flood-color="#000000" flood-opacity="0.65"/>
        </filter>
      </defs>
      <path d="M ${WINDOW_PAD_X},${OG_HEIGHT + 20} L ${WINDOW_PAD_X},${WINDOW_PAD_TOP + WINDOW_RADIUS} Q ${WINDOW_PAD_X},${WINDOW_PAD_TOP} ${WINDOW_PAD_X + WINDOW_RADIUS},${WINDOW_PAD_TOP} L ${OG_WIDTH - WINDOW_PAD_X - WINDOW_RADIUS},${WINDOW_PAD_TOP} Q ${OG_WIDTH - WINDOW_PAD_X},${WINDOW_PAD_TOP} ${OG_WIDTH - WINDOW_PAD_X},${WINDOW_PAD_TOP + WINDOW_RADIUS} L ${OG_WIDTH - WINDOW_PAD_X},${OG_HEIGHT + 20} Z" fill="#000" filter="url(#winShadow)"/>
    </svg>`
  )

  const borderSvg = Buffer.from(
    `<svg width="${OG_WIDTH}" height="${OG_HEIGHT}" xmlns="http://www.w3.org/2000/svg">
      <path d="M ${WINDOW_PAD_X},${OG_HEIGHT} L ${WINDOW_PAD_X},${WINDOW_PAD_TOP + WINDOW_RADIUS} Q ${WINDOW_PAD_X},${WINDOW_PAD_TOP} ${WINDOW_PAD_X + WINDOW_RADIUS},${WINDOW_PAD_TOP} L ${OG_WIDTH - WINDOW_PAD_X - WINDOW_RADIUS},${WINDOW_PAD_TOP} Q ${OG_WIDTH - WINDOW_PAD_X},${WINDOW_PAD_TOP} ${OG_WIDTH - WINDOW_PAD_X},${WINDOW_PAD_TOP + WINDOW_RADIUS} L ${OG_WIDTH - WINDOW_PAD_X},${OG_HEIGHT}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
    </svg>`
  )

  return sharp({
    create: {
      width: OG_WIDTH,
      height: OG_HEIGHT,
      channels: 4,
      background: MATTE_RGB,
    },
  })
    .composite([
      { input: shadowAndBorderSvg, left: 0, top: 0 },
      { input: rounded, left: WINDOW_PAD_X, top: WINDOW_PAD_TOP },
      { input: borderSvg, left: 0, top: 0 },
    ])
    .jpeg({ quality: 92, mozjpeg: true })
    .toBuffer()
}

async function main() {
  if (!existsSync(join(DIST_DIR, "index.html"))) {
    throw new Error("dist/client/index.html not found. Run `pnpm build` first.")
  }

  const server = await startStaticServer(DIST_DIR)

  try {
    const browser = await chromium.launch({
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
      args: ["--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
    })

    try {
      const context = await browser.newContext({
        viewport: { width: 1440, height: 800 },
        deviceScaleFactor: 2,
        colorScheme: "dark",
      })
      await context.addInitScript(() => {
        localStorage.setItem("theme", "dark")
      })

      const page = await context.newPage()
      await page.goto(server.url, { waitUntil: "domcontentloaded" })

      await page.addStyleTag({
        content: `
          [data-welcome] { padding-top: 6.5rem !important; margin-bottom: 2rem !important; }
          #scroll-progress { display: none !important; }
        `,
      })

      await page.waitForTimeout(3200)

      await page.evaluate(
        ({ giraffeUrl, gameCovers, posterUrl }) => {
          // Replace giraffe emoji text node with a PNG so headless Linux never shows a tofu box
          const welcomeName = document.querySelector("[data-welcome-name]")
          if (welcomeName) {
            for (const el of welcomeName.querySelectorAll("span")) {
              if (el.textContent?.trim() === "🦒") {
                el.textContent = ""
                const img = document.createElement("img")
                img.src = giraffeUrl
                img.alt = "giraffe"
                img.style.width = "0.88em"
                img.style.height = "0.88em"
                img.style.display = "block"
                img.style.transform = "scaleX(-1)"
                el.appendChild(img)
              }
            }
          }

          const gamesSlot = document.querySelector('[data-og-slot="games"]')
          if (!gamesSlot) throw new Error("Missing games placeholder for homepage OG capture")
          gamesSlot.classList.remove("animate-pulse")
          gamesSlot.innerHTML = gameCovers
            .map(
              (src) =>
                `<div class="size-16 md:size-19" style="overflow:hidden;border-radius:0.5rem;"><img src="${src}" alt="" style="width:100%;height:100%;object-fit:cover;object-position:center;display:block;" /></div>`
            )
            .join("")

          const moviesSlot = document.querySelector('[data-og-slot="movies"]')
          if (!moviesSlot) throw new Error("Missing movies placeholder for homepage OG capture")
          moviesSlot.innerHTML = `
            <span class="text-base font-medium">recently watched</span>
            <div class="flex h-full flex-col items-center justify-center gap-1 pb-2">
              <img src="${posterUrl}" alt="The Fellowship of the Ring" class="h-[72px] w-12 rounded-md object-cover shadow" />
              <h2 class="text-center text-sm leading-tight">The Fellowship of th...</h2>
              <p class="text-primary-strong text-center text-base leading-none tracking-widest">★★★★★</p>
            </div>
          `
        },
        { giraffeUrl: GIRAFFE_URL, gameCovers: GAME_COVERS, posterUrl: FELLOWSHIP_POSTER }
      )

      const brokenImgs = await page.evaluate(async () => {
        await document.fonts.ready
        const imgs = Array.from(document.querySelectorAll("img"))
        await Promise.all(
          imgs.map((img) =>
            img.complete
              ? Promise.resolve()
              : new Promise((res) => {
                  const timer = setTimeout(res, 5000)
                  img.addEventListener(
                    "load",
                    () => {
                      clearTimeout(timer)
                      res(undefined)
                    },
                    { once: true }
                  )
                  img.addEventListener(
                    "error",
                    () => {
                      clearTimeout(timer)
                      res(undefined)
                    },
                    { once: true }
                  )
                })
          )
        )
        return imgs
          .filter((img) => {
            const rect = img.getBoundingClientRect()
            const inViewport = rect.width > 0 && rect.height > 0 && rect.top < window.innerHeight && rect.bottom > 0
            return inViewport && (!img.complete || img.naturalWidth === 0)
          })
          .map((img) => img.src)
      })
      if (brokenImgs.length > 0) {
        throw new Error(`Failed to load images for home OG capture: ${brokenImgs.join(", ")}`)
      }

      await page.waitForTimeout(250)

      const raw = await page.screenshot({ type: "png" })
      const framed = await frameScreenshot(raw)
      const outPath = resolve(process.cwd(), "public/preview.jpg")
      writeFileSync(outPath, framed)
      console.log(`Wrote ${outPath} (${Math.round(framed.length / 1024)} KB)`)
    } finally {
      await browser.close()
    }
  } finally {
    await server.close()
  }
}

await main()
