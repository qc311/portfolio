// Content model. Every project/experiment is one .mdx file in /content.
// Frontmatter is validated here — a missing or misspelled field fails the build
// with a readable error instead of silently rendering wrong.
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      order: z.number(), // homepage position (1 = first)
      year: z.number(),
      type: z.string(), // "Branding & Web Design" — `&` joins two terms
      medium: z.string(), // "Web & Print"
      summary: z.string(), // the one-liner on cards + top of detail page
      role: z.string(),
      timeline: z.string().optional(), // "Sep–Dec 2024"; falls back to year
      tools: z.array(z.string()),
      disciplines: z.array(z.string()).optional(), // "Type" tags on the detail page: up to 3 disciplines
      team: z.array(z.string()).optional(), // English first name + family name
      cover: image().optional(), // ../../assets/projects/<slug>/cover.jpg
      coverAlt: z.string().optional(),
      coverVideo: z.string().optional(), // /media/<slug>/loop.mp4 (5–8s, muted, small)
      coverCaption: z.string().optional(), // small gray line under the detail-page cover
      links: z.array(z.object({ label: z.string(), href: z.string() })).optional(),
      jumps: z.array(z.object({ label: z.string(), href: z.string() })).optional(), // in-page section links under the info card
      draft: z.boolean().default(false), // true = hidden from the site
    }),
});

const experiments = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './content/experiments' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      order: z.number(),
      year: z.number(),
      type: z.string(),
      tools: z.array(z.string()),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      coverVideo: z.string().optional(),
      coverCaption: z.string().optional(),
      links: z.array(z.object({ label: z.string(), href: z.string() })).optional(), // pill buttons under the title
      draft: z.boolean().default(false),
    }),
});

export const collections = { projects, experiments };
