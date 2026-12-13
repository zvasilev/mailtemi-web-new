import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { blogCategories } from './lib/blog-categories';

const blog = defineCollection({
  // '-index.md' (and any other dash-prefixed file) is list-page config in the
  // original site, not a post — exclude it.
  loader: glob({ pattern: ['**/*.{md,mdx}', '!**/-*.{md,mdx}'], base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    date: z.coerce.date().optional(),
    image: z.string().optional(),
    imageMobile: z.string().optional(),
    imageAlt: z.string().optional(),
    author: z.string().optional(),
    categories: z.array(z.enum(blogCategories)).min(1).max(3).default(['Email']),
    draft: z.boolean().optional(),
    featured: z.boolean().optional(),
    // Set on machine-translated posts awaiting a native-speaker pass.
    machineTranslated: z.boolean().optional(),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date().optional(),
    description: z.string().optional(),
    excerpt: z.string().optional().nullable(),
    draft: z.boolean().optional(),
    machineTranslated: z.boolean().optional(),
  }),
});

const features = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/features' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    group: z.enum(['mail', 'calendar', 'contacts', 'files', 'privacy', 'connections']),
    layout: z.enum(['spotlight', 'detail', 'context', 'gallery']).default('detail'),
    order: z.number().default(0),
    icon: z.string().default('check'),
    screenshot: image().optional(),
    screenshotAlt: z.string().default(''),
    caption: z.string().optional(),
    presentation: z.enum(['phone', 'tablet']).default('phone'),
    crop: z.string().default('50% 50%'),
    regions: z.array(z.object({
      x: z.number().nonnegative(),
      y: z.number().nonnegative(),
      width: z.number().positive(),
      height: z.number().positive(),
    })).optional(),
    draft: z.boolean().default(false),
  }).refine((data) => data.layout !== 'context' || Boolean(data.screenshot && data.regions?.length), {
    message: 'A context feature needs a screenshot and at least one crop region.',
  }).refine((data) => data.layout !== 'gallery' || Boolean(data.screenshot), {
    message: 'A gallery feature needs a screenshot.',
  }),
});

const featureSections = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/feature-sections' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    eyebrow: z.string(),
    overviewTitle: z.string().optional(),
    overviewText: z.string().optional(),
    highlightsTitle: z.string().optional(),
    contextTitle: z.string().optional(),
    contextDescription: z.string().optional(),
    screenshot: image().optional(),
    screenshotAlt: z.string().default(''),
    caption: z.string().optional(),
  }),
});

const homepage = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/home' }),
  schema: z.object({
    title: z.string(),
    accent: z.string(),
    eyebrow: z.string(),
    note: z.string(),
  }),
});

const releases = defineCollection({
 loader: glob({pattern:'**/*.md',base:'./src/content/releases'}),
 schema: z.object({version:z.string(),date:z.preprocess(value=>value==null||value===''?undefined:value,z.coerce.date().optional()),draft:z.boolean().default(false)}).refine(data=>data.draft || Boolean(data.date), {message:'Published releases require a release date.'}),
});
const roadmap = defineCollection({
 loader: glob({pattern:'**/*.md',base:'./src/content/roadmap'}),
 schema: ({ image }) => z.object({
   title: z.string(),
   order: z.number().default(0),
   draft: z.boolean().default(false),
   image: image().optional(),
   imageAlt: z.string().default(''),
   caption: z.string().optional(),
 }),
});
export const collections = { releases, roadmap, blog, pages, features, featureSections, homepage };
