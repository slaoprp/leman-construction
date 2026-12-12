import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const entries = (folder: string) => glob({ pattern: '*.json', base: `./src/content/${folder}` })

const company = defineCollection({
  loader: entries('company'),
  schema: z.object({
    phone: z.string(),
    phoneHref: z.string(),
    email: z.string(),
    address: z.string(),
    hours: z.string(),
    mapsUrl: z.string(),
    rating: z.string(),
    reviewCount: z.number(),
    moreServices: z.array(z.string()),
  }),
})

const founder = defineCollection({
  loader: entries('founder'),
  schema: z.object({
    name: z.string(),
    role: z.string(),
    quote: z.string(),
    tags: z.array(z.string()),
  }),
})

const stats = defineCollection({
  loader: entries('stats'),
  schema: z.object({ order: z.number(), value: z.number(), suffix: z.string(), label: z.string() }),
})

const services = defineCollection({
  loader: entries('services'),
  schema: z.object({ order: z.number(), title: z.string(), description: z.string(), works: z.array(z.string()) }),
})

const projects = defineCollection({
  loader: entries('projects'),
  schema: z.object({
    order: z.number(),
    title: z.string(),
    place: z.string(),
    category: z.enum(['Façade', 'Construction', 'Rénovation']),
    description: z.string(),
    figure: z.string(),
    figureLabel: z.string(),
  }),
})

const steps = defineCollection({
  loader: entries('steps'),
  schema: z.object({ order: z.number(), title: z.string(), description: z.string() }),
})

const reviews = defineCollection({
  loader: entries('reviews'),
  schema: z.object({ order: z.number(), author: z.string(), initials: z.string(), quote: z.string() }),
})

const faq = defineCollection({
  loader: entries('faq'),
  schema: z.object({
    order: z.number(),
    question: z.string(),
    answer: z.string(),
    topic: z.enum(['Zone', 'Chantier', 'Devis']),
  }),
})

export const collections = { company, founder, stats, services, projects, steps, reviews, faq }
