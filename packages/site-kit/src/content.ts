export type ProjectCategory = 'Façade' | 'Construction' | 'Rénovation'
export type FaqTopic = 'Zone' | 'Chantier' | 'Devis'

export interface Stat {
  value: number
  suffix: string
  label: string
}

export interface Service {
  title: string
  description: string
  works: string[]
}

export interface Project {
  title: string
  place: string
  category: ProjectCategory
  description: string
  figure: string
  figureLabel: string
}

export interface Step {
  title: string
  description: string
}

export interface Review {
  author: string
  initials: string
  quote: string
}

export interface FaqEntry {
  question: string
  answer: string
  topic: FaqTopic
}

export interface Founder {
  name: string
  role: string
  quote: string
  tags: string[]
}

export interface Company {
  phone: string
  phoneHref: string
  email: string
  address: string
  hours: string
  mapsUrl: string
  rating: string
  reviewCount: number
  stats: Stat[]
  services: Service[]
  moreServices: string[]
  projects: Project[]
  steps: Step[]
  reviews: Review[]
  faq: FaqEntry[]
  founder: Founder
}

type Ordered = { order: number }
type Files<T> = Record<string, T>

function sorted<T extends Ordered>(files: Files<T>): Array<Omit<T, 'order'>> {
  return Object.values(files)
    .sort((first, second) => first.order - second.order)
    .map(({ order: _order, ...entry }) => entry)
}

function single<T>(files: Files<T>, folder: string): T {
  const [entry] = Object.values(files)
  if (!entry) throw new Error(`src/content/${folder} : aucun fichier JSON, le site ne peut pas se construire.`)
  return entry
}

const info = single(import.meta.glob<Omit<Company, 'stats' | 'services' | 'projects' | 'steps' | 'reviews' | 'faq' | 'founder'>>('/src/content/company/*.json', { eager: true, import: 'default' }), 'company')

export const company: Company = {
  ...info,
  founder: single(import.meta.glob<Founder>('/src/content/founder/*.json', { eager: true, import: 'default' }), 'founder'),
  stats: sorted(import.meta.glob<Stat & Ordered>('/src/content/stats/*.json', { eager: true, import: 'default' })),
  services: sorted(import.meta.glob<Service & Ordered>('/src/content/services/*.json', { eager: true, import: 'default' })),
  projects: sorted(import.meta.glob<Project & Ordered>('/src/content/projects/*.json', { eager: true, import: 'default' })),
  steps: sorted(import.meta.glob<Step & Ordered>('/src/content/steps/*.json', { eager: true, import: 'default' })),
  reviews: sorted(import.meta.glob<Review & Ordered>('/src/content/reviews/*.json', { eager: true, import: 'default' })),
  faq: sorted(import.meta.glob<FaqEntry & Ordered>('/src/content/faq/*.json', { eager: true, import: 'default' })),
}

export function frenchNumber(value: number): string {
  return String(value).replace('.', ',')
}

export function firstSentence(quote: string): string {
  return quote.split(/[.!:]/)[0] ?? quote
}

export function contactLines(): Array<{ label: string; value: string }> {
  return [
    { label: 'Téléphone', value: company.phone },
    { label: 'E-mail', value: company.email },
    { label: 'Adresse', value: company.address },
    { label: 'Horaires', value: company.hours },
  ]
}
