import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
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

// Copied by scripts/sync-docs.mjs. Change these pages in the repository each one names.
const docs = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/docs" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    product: z.string(),
    source: z.string(),
    revision: z.string(),
    date: z.coerce.date(),
    tasks: z.number().optional(),
    done: z.number().optional(),
  }),
});

export const collections = { blog, docs };
