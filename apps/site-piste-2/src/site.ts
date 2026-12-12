import { parseSiteConfig } from '@saas-blueprint/site-kit/site-config'
import rawConfig from '../site.config.json'
import { logoIds } from './brand/logos'

export const site = parseSiteConfig(rawConfig, { logoIds, source: 'apps/site-piste-2/site.config.json' })

export const meta = {
  title: 'Léman Construction SA, construction et rénovation en Suisse romande',
  description:
    'Rénovation complète, gros œuvre, façades, électricité et finitions en Suisse romande : une entreprise générale, un seul interlocuteur.',
  fonts: 'https://fonts.googleapis.com/css2?family=Phudu:wght@500;600&family=Momo+Trust+Sans:wght@400;500&display=swap',
  previewLabel: 'Piste 2 · aperçu',
}
