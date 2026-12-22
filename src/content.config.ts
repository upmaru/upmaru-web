import { defineCollection, z } from "astro:content";
import { POST_SCENES } from "./brand/posts.mjs";

const blog = defineCollection({
  schema: z.object({
    title: z.string(),
    description: z.string(),
    author: z.string().default("Upmaru Team"),
    authorImage: z.string().optional(),
    coverImage: z.string().optional(),
    scene: z.enum(POST_SCENES).default("pages"),
    ogImage: z.string().optional(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
