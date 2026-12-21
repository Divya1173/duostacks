import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const profiles = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/profiles' }),
  schema: z.object({
    name: z.string(),
    initials: z.string(),
    headline: z.string(),
    heroTitle: z.string(),
    summary: z.string(),
    tagline: z.string(),
    experienceIntro: z.string(),
    contactIntro: z.string(),
    email: z.email(),
    linkedin: z.url({ protocol: /^https$/ }),
    github: z.url({ protocol: /^https$/ }).optional(),
    projects: z.array(z.object({ title: z.string(), metric: z.string().max(8).optional(), category: z.string(), description: z.string(), context: z.string(), details: z.array(z.string()) })),
    experience: z.array(z.object({ company: z.string(), period: z.string(), summary: z.string(), highlights: z.array(z.string()) })),
    skills: z.array(z.object({ category: z.string(), label: z.string().max(12), summary: z.string(), items: z.array(z.string()) })),
    certifications: z.array(z.object({
      name: z.string(),
      issuer: z.string().optional(),
      period: z.string().optional(),
      status: z.enum(['current', 'previous', 'earned']),
      credentialId: z.string().min(1).optional(),
      credentialUrl: z.url({ protocol: /^https$/ }).optional(),
      certificateFile: z.string().regex(/^\/certificates\/[a-zA-Z0-9_-]+\.(pdf|png|jpg|jpeg)$/).optional(),
    })),
    education: z.array(z.object({ qualification: z.string(), institution: z.string(), period: z.string(), result: z.string() })),
    publications: z.array(z.object({ title: z.string(), detail: z.string() })),
    achievements: z.array(z.string()),
  }),
});

export const collections = { profiles };
