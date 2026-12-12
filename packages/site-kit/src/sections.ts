import type { Component } from 'vue'
import type { SectionId, VariantId } from './site-config'

export interface VariantEntry {
  title: string
  component: Component
}

export type SectionVariants = Record<VariantId, VariantEntry>
export type SectionRegistry = Record<SectionId, SectionVariants>

export const SECTION_PLACES: Record<SectionId, { anchor: string; label: string }> = {
  hero: { anchor: 'top', label: 'Hero' },
  services: { anchor: 'services', label: 'Services' },
  about: { anchor: 'apropos', label: 'À propos' },
  projects: { anchor: 'realisations', label: 'Réalisations' },
  process: { anchor: 'processus', label: 'Processus' },
  reviews: { anchor: 'avis', label: 'Avis' },
  faq: { anchor: 'faq', label: 'FAQ' },
  contact: { anchor: 'contact', label: 'Contact' },
}
