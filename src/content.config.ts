import { glob } from "astro/loaders"
import { z } from "astro/zod"
import { type ImageFunction, defineCollection } from "astro:content"

const imageSchema = (image: ImageFunction) =>
  z.object({
    type: z.literal("image"),
    src: image(),
    alt: z.string().optional(),
  })

const videoSchema = z.object({
  type: z.literal("video"),
  src: z.string(),
  // "phone": the video is a bare phone screen; the page draws rounded corners and a bezel around it
  frame: z.literal("phone").optional(),
})

const mediaSchema = (image: ImageFunction) => z.union([imageSchema(image), videoSchema])

const linkSchema = z.object({
  url: z.string(),
  name: z.string(),
  icon: z.enum(["apple", "github", "link", "tags"]),
})
const durationSchema = z.object({
  start: z.coerce.date(),
  end: z.union([z.coerce.date(), z.literal("Present")]).optional(),
})

const work = defineCollection({
  loader: glob({ base: "./src/content/work", pattern: "**/*.json" }),
  schema: ({ image }) =>
    z.object({
      // basic
      title: z.string(),
      status: z.enum(["wip", "featured", "archived"]),
      caption: z.string(),
      description: z.array(z.string()),
      duration: durationSchema,

      seoDescription: z.string(),

      // links
      links: z.array(linkSchema),

      // tags
      tags: z.array(z.string()),

      // media
      banner: mediaSchema(image),
      card: z.union([
        imageSchema(image),
        videoSchema.extend({ poster: image(), posterTime: z.number().nonnegative().optional() }),
      ]),
      media: z.array(mediaSchema(image)).optional(),
    }),
})

export const collections = { work }
