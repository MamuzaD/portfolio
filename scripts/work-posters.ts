import { z } from "zod"

// Run after changing a project card video. Only this command needs FFmpeg.
import { execFileSync } from "node:child_process"
import { readdirSync, readFileSync } from "node:fs"

const projectSchema = z.object({
  card: z.discriminatedUnion("type", [
    z.object({ type: z.literal("image") }),
    z.object({
      type: z.literal("video"),
      src: z.string().regex(/^\/work\/[\w-]+\/[\w.-]+\.mp4$/),
      poster: z.string().regex(/^\/src\/assets\/work\/[\w-]+\/poster\.webp$/),
      posterTime: z.number().nonnegative().optional(),
    }),
  ]),
})

for (const file of readdirSync("src/content/work")) {
  if (!file.endsWith(".json")) continue
  const project: unknown = JSON.parse(readFileSync(`src/content/work/${file}`, "utf8"))
  const { card } = projectSchema.parse(project)
  if (card.type !== "video") continue

  execFileSync("ffmpeg", [
    "-loglevel",
    "error",
    "-y",
    ...(card.posterTime != null ? ["-ss", String(card.posterTime)] : []),
    "-i",
    `public${card.src}`,
    "-frames:v",
    "1",
    "-quality",
    "55",
    `.${card.poster}`,
  ])
}
