import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const post = defineCollection({
  loader: glob({ base: "./src/content/post", pattern: "*/index.md" }),
  schema: z.object({
    title: z.string(),
    date: z.string(),
    categories: z.array(z.string()).optional(),
    tags: z.array(z.string()).optional(),
    banner: z.string().optional(),
  }),
});

export const collections = { post };
