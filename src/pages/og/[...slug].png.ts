import type { APIRoute, GetStaticPaths } from "astro"
import { z } from "astro/zod"
import { getCollection, type CollectionEntry } from "astro:content"

import type { PreviewSpec } from "@/lib/og/assets"
import { generateProjectOg, generateResumeOg, generateWorkIndexOg } from "@/lib/og/templates"
import { byRecency } from "@/lib/utils"

import { readFileSync } from "node:fs"
import { resolve } from "node:path"

export const prerender = true

type WorkEntry = CollectionEntry<"work">

const rawCardSchema = z.object({
  card: z.discriminatedUnion("type", [
    z.object({ type: z.literal("image"), src: z.string() }),
    z.object({ type: z.literal("video"), poster: z.string() }),
  ]),
})

const PREVIEW_OVERRIDES: Record<string, PreviewSpec> = {
  fliptrick: { src: "/src/assets/work/fliptrick/icon.png", fit: "icon" },
  vidlogd: { src: "/src/assets/work/vidlogd/stats.webp", crop: { left: 190, top: 80, width: 1114, height: 805 } },
  monk: { src: "/public/work/monk/monk.webp", crop: { left: 0, top: 0, width: 570, height: 412 } },
  "acm-unlv": {
    src: "/public/work/acm/acm.jpg",
    crop: { left: 0, top: 0, width: 1400, height: 760 },
    fit: "letterbox",
    anchor: "start",
  },
}

// Reads the raw work JSON directly because Astro's `image()` content schema transforms
// file paths into processed ImageMetadata URLs at build time.
function getPreviewSpec(slug: string): PreviewSpec {
  const override = PREVIEW_OVERRIDES[slug]
  if (override) return override
  const raw: unknown = JSON.parse(readFileSync(resolve(process.cwd(), `src/content/work/${slug}.json`), "utf8"))
  const { card } = rawCardSchema.parse(raw)
  return { src: card.type === "video" ? card.poster : card.src }
}

function formatYearLabel(duration: WorkEntry["data"]["duration"]): string {
  const startYear = duration.start.getUTCFullYear()
  if (duration.end === "Present") return `${startYear} — Present`
  if (duration.end) {
    const endYear = duration.end.getUTCFullYear()
    return endYear === startYear ? String(startYear) : `${startYear} — ${endYear}`
  }
  return String(startYear)
}

type RouteProps =
  | { kind: "work-index"; previews: PreviewSpec[]; projectCount: number }
  | { kind: "resume" }
  | { kind: "project"; entry: WorkEntry }

export const getStaticPaths: GetStaticPaths = async () => {
  const active = (await getCollection("work")).filter((entry) => entry.data.status !== "archived").sort(byRecency)

  const previews = active.slice(0, 4).map((entry) => getPreviewSpec(entry.id))

  return [
    {
      params: { slug: "work" },
      props: { kind: "work-index", previews, projectCount: active.length } satisfies RouteProps,
    },
    {
      params: { slug: "resume" },
      props: { kind: "resume" } satisfies RouteProps,
    },
    ...active.map((entry) => ({
      params: { slug: `work/${entry.id}` },
      props: { kind: "project", entry } satisfies RouteProps,
    })),
  ]
}

export const GET: APIRoute = async ({ props }) => {
  const route = props as RouteProps

  let png: Buffer
  if (route.kind === "work-index") {
    png = await generateWorkIndexOg(route.previews, route.projectCount)
  } else if (route.kind === "resume") {
    png = await generateResumeOg()
  } else {
    const { entry } = route
    png = await generateProjectOg({
      slug: entry.id,
      title: entry.data.title,
      caption: entry.data.caption,
      tags: entry.data.tags,
      yearLabel: formatYearLabel(entry.data.duration),
      preview: getPreviewSpec(entry.id),
    })
  }

  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png" },
  })
}
