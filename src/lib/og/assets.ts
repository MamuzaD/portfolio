import { Resvg } from "@resvg/resvg-js"
import type { ReactNode } from "react"
import satori, { type Font } from "satori"
import sharp from "sharp"

import { OG_HEIGHT, OG_WIDTH } from "./constants"

import { readFileSync } from "node:fs"
import { resolve } from "node:path"

const ROOT = process.cwd()

let cachedFonts: Font[] | null = null
let cachedBgDataUri: string | null = null
let cachedAvatarDataUri: string | null = null

export type PreviewSpec = {
  src: string
  crop?: { left: number; top: number; width: number; height: number }
  fit?: "auto" | "letterbox" | "icon"
  anchor?: "center" | "start"
}

const FONT_SPECS: readonly [name: string, file: string, weight: Font["weight"]][] = [
  ["Syne", "@fontsource/syne/files/syne-latin-800-normal.woff", 800],
  ["Inter", "@fontsource/inter/files/inter-latin-400-normal.woff", 400],
  ["Inter", "@fontsource/inter/files/inter-latin-500-normal.woff", 500],
  ["Inter", "@fontsource/inter/files/inter-latin-600-normal.woff", 600],
  ["Inter", "@fontsource/inter/files/inter-latin-700-normal.woff", 700],
  ["JetBrains Mono", "@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff", 400],
  ["JetBrains Mono", "@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff", 500],
]

function loadFonts(): Font[] {
  if (cachedFonts) return cachedFonts
  cachedFonts = FONT_SPECS.map(([name, file, weight]) => ({
    name,
    data: readFileSync(resolve(ROOT, "node_modules", file)),
    weight,
    style: "normal",
  }))
  return cachedFonts
}

export async function getBgDataUri(): Promise<string> {
  if (cachedBgDataUri) return cachedBgDataUri
  const buf = await sharp(resolve(ROOT, "src/assets/backgrounds/dithering-dark.webp"))
    .resize(OG_WIDTH, OG_HEIGHT, { fit: "cover", position: "center" })
    .jpeg({ quality: 82 })
    .toBuffer()
  cachedBgDataUri = `data:image/jpeg;base64,${buf.toString("base64")}`
  return cachedBgDataUri
}

export async function getAvatarDataUri(): Promise<string> {
  if (cachedAvatarDataUri) return cachedAvatarDataUri
  const buf = await sharp(resolve(ROOT, "src/assets/profile/me.jpg"))
    .resize(88, 88, { fit: "cover", position: "center" })
    .jpeg({ quality: 90 })
    .toBuffer()
  cachedAvatarDataUri = `data:image/jpeg;base64,${buf.toString("base64")}`
  return cachedAvatarDataUri
}

async function samplePixel(input: string | Buffer, left: number, top: number) {
  const px = await sharp(input).extract({ left, top, width: 1, height: 1 }).removeAlpha().raw().toBuffer()
  return { r: px[0] ?? 15, g: px[1] ?? 15, b: px[2] ?? 15, alpha: 1 }
}

function samplePaddingColor(source: string | Buffer, width: number, height: number, vertical: boolean) {
  if (vertical) return samplePixel(source, Math.floor(width / 2), Math.max(0, height - 4))
  return samplePixel(source, Math.max(0, width - 4), Math.floor(height / 2))
}

export async function loadPreviewDataUri(spec: PreviewSpec, width: number, height: number): Promise<string> {
  const absPath = resolve(ROOT, spec.src.replace(/^\//, ""))
  const source: string | Buffer = spec.crop ? await sharp(absPath).extract(spec.crop).toBuffer() : absPath

  let out: Buffer
  if (spec.fit === "icon") {
    const size = Math.round(Math.min(width, height) * 0.62)
    const radius = Math.round(size * 0.22)
    const mask = Buffer.from(
      `<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}" ry="${radius}"/></svg>`
    )
    const icon = await sharp(source)
      .resize(size, size, { fit: "cover" })
      .composite([{ input: mask, blend: "dest-in" }])
      .png()
      .toBuffer()
    out = await sharp({ create: { width, height, channels: 4, background: { r: 17, g: 17, b: 17, alpha: 1 } } })
      .composite([{ input: icon, left: Math.round((width - size) / 2), top: Math.round((height - size) / 2) }])
      .png()
      .toBuffer()
  } else if (spec.fit === "letterbox") {
    const meta = await sharp(source).metadata()
    const sw = meta.width ?? width
    const sh = meta.height ?? height
    const scale = Math.min(width / sw, height / sh)
    const w = Math.round(sw * scale)
    const h = Math.round(sh * scale)
    const padY = height - h
    const padX = width - w
    const top = spec.anchor === "start" ? 0 : Math.floor(padY / 2)
    const left = spec.anchor === "start" ? 0 : Math.floor(padX / 2)
    const background = await samplePaddingColor(source, sw, sh, padY > 0)

    out = await sharp(source)
      .resize(w, h)
      .extend({ top, bottom: padY - top, left, right: padX - left, background })
      .png()
      .toBuffer()
  } else if (spec.crop) {
    out = await sharp(source).resize(width, height, { fit: "cover", position: "center" }).png().toBuffer()
  } else {
    const meta = await sharp(source).metadata()
    const ratio = meta.width && meta.height ? meta.width / meta.height : width / height
    const useCover = ratio >= 1.2 && ratio <= 1.85
    const bg = useCover ? { r: 15, g: 15, b: 15, alpha: 1 } : await samplePixel(source, 0, 0)
    out = await sharp(source)
      .resize(width, height, { fit: useCover ? "cover" : "contain", position: "center", background: bg })
      .png()
      .toBuffer()
  }

  return `data:image/png;base64,${out.toString("base64")}`
}

export async function renderToPng(element: ReactNode): Promise<Buffer> {
  const svg = await satori(element, {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    fonts: loadFonts(),
  })
  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: OG_WIDTH },
  })
  return Buffer.from(resvg.render().asPng())
}
