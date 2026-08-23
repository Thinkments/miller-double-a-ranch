import { defineCollection, z } from 'astro:content';

const blogCollection = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string().max(65),
    description: z.string().min(50).max(160),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    author: z.string().default('Miller Double A Ranch Pro Staff'),
    heroImage: z.string().default('/assets/hero.jpg'),
    altText: z.string(),
    category: z.enum(['Whitetail Tactics', 'Exotic Hunting Guides', 'Lodge & Processing', 'Field Dressing & Gear']),
    tags: z.array(z.string()),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog: blogCollection };
