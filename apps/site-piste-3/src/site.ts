import { parseSiteConfig } from '@saas-blueprint/site-kit/site-config'
import rawConfig from '../site.config.json'
import { logoIds } from './brand/logos'

export const site = parseSiteConfig(rawConfig, { logoIds, source: 'apps/site-piste-3/site.config.json' })

export const meta = {
  title: 'Léman Construction, rénovation en Suisse romande',
  description:
    "Rénovation d'appartements et de maisons en Suisse romande : un seul interlocuteur, des finitions soignées, un chantier suivi de près.",
  fonts:
    'https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600&family=Cormorant+Garamond:wght@600&display=swap',
  previewLabel: 'Piste 3 · aperçu',
}
