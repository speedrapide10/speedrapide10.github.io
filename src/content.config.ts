import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '{en,fr}/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    /** One sentence, shown in lists and used as the meta description. */
    summary: z.string(),
    order: z.number(),
    stack: z.array(z.string()),
    /** Leave out when the source is private. */
    repo: z.url().optional(),
  }),
});

export const collections = { projects };
