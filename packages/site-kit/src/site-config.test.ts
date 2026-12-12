import { describe, expect, it } from 'vitest'
import { chosenVariant, parseSiteConfig, SiteConfigError } from './site-config'

const rules = { logoIds: ['current', 'seal'] as const, source: 'site.config.json' }

describe('parseSiteConfig', () => {
  it('keeps the order and the variants of the listed sections', () => {
    const config = parseSiteConfig(
      {
        logo: 'seal',
        sections: [
          { id: 'hero', variant: 'B' },
          { id: 'contact', variant: 'C' },
        ],
      },
      rules
    )
    expect(config.logo).toBe('seal')
    expect(config.sections.map((choice) => `${choice.id}:${choice.variant}`)).toEqual(['hero:B', 'contact:C'])
    expect(chosenVariant(config, 'faq')).toBe('A')
  })

  it('names every problem at once', () => {
    const attempt = () =>
      parseSiteConfig(
        {
          logo: 'unknown',
          sections: [
            { id: 'hero', variant: 'D' },
            { id: 'blog', variant: 'A' },
            { id: 'faq', variant: 'A' },
            { id: 'faq', variant: 'B' },
          ],
        },
        rules
      )
    expect(attempt).toThrow(SiteConfigError)
    expect(attempt).toThrow(/logo vaut "unknown"/)
    expect(attempt).toThrow(/sections\[0\]\.variant/)
    expect(attempt).toThrow(/sections\[1\]\.id vaut "blog"/)
    expect(attempt).toThrow(/"faq" apparaît deux fois/)
  })

  it('refuses an empty section list', () => {
    expect(() => parseSiteConfig({ logo: 'current', sections: [] }, rules)).toThrow(/liste non vide/)
  })
})
