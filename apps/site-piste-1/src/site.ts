import { parseSiteConfig } from '@saas-blueprint/site-kit/site-config'
import rawConfig from '../site.config.json'
import { logoIds } from './brand/logos'

export const site = parseSiteConfig(rawConfig, { logoIds, source: 'apps/site-piste-1/site.config.json' })

export const meta = {
  title: 'Léman Construction, construction et rénovation en Suisse romande',
  description:
    'Rénovation complète, maçonnerie, façades, électricité et finitions en Suisse romande : un seul interlocuteur, de la démolition aux finitions.',
  fonts:
    'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600&family=DM+Sans:opsz,wght@9..40,400;9..40,500&display=swap',
  previewLabel: 'Piste 1 · aperçu',
}
