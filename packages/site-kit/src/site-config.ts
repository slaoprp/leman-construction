export const SECTION_IDS = ['hero', 'services', 'about', 'projects', 'process', 'reviews', 'faq', 'contact'] as const
export const VARIANT_IDS = ['A', 'B', 'C'] as const

export type SectionId = (typeof SECTION_IDS)[number]
export type VariantId = (typeof VARIANT_IDS)[number]

export interface SectionChoice {
  id: SectionId
  variant: VariantId
}

export interface SiteConfig<LogoId extends string = string> {
  logo: LogoId
  sections: SectionChoice[]
}

export interface ConfigRules<LogoId extends string> {
  logoIds: readonly LogoId[]
  source: string
}

export class SiteConfigError extends Error {
  constructor(source: string, problems: string[]) {
    super(`${source} n'est pas valide :\n${problems.map((problem) => `  - ${problem}`).join('\n')}`)
    this.name = 'SiteConfigError'
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isOneOf = <T extends string>(allowed: readonly T[], value: unknown): value is T =>
  typeof value === 'string' && (allowed as readonly string[]).includes(value)

const listOf = (values: readonly string[]) => values.map((value) => `"${value}"`).join(', ')

function readSection(entry: unknown, position: number, problems: string[]): SectionChoice | undefined {
  const where = `sections[${position}]`
  if (!isRecord(entry)) {
    problems.push(`${where} doit être un objet { "id": …, "variant": … }`)
    return undefined
  }
  if (!isOneOf(SECTION_IDS, entry.id)) {
    problems.push(`${where}.id vaut ${JSON.stringify(entry.id)} ; valeurs possibles : ${listOf(SECTION_IDS)}`)
    return undefined
  }
  if (!isOneOf(VARIANT_IDS, entry.variant)) {
    problems.push(
      `${where}.variant (section "${entry.id}") vaut ${JSON.stringify(entry.variant)} ; valeurs possibles : ${listOf(VARIANT_IDS)}`
    )
    return undefined
  }
  return { id: entry.id, variant: entry.variant }
}

export function parseSiteConfig<LogoId extends string>(raw: unknown, rules: ConfigRules<LogoId>): SiteConfig<LogoId> {
  const problems: string[] = []
  if (!isRecord(raw)) throw new SiteConfigError(rules.source, ['le fichier doit contenir un objet JSON'])

  if (!isOneOf(rules.logoIds, raw.logo)) {
    problems.push(`logo vaut ${JSON.stringify(raw.logo)} ; valeurs possibles : ${listOf(rules.logoIds)}`)
  }

  const sections: SectionChoice[] = []
  if (!Array.isArray(raw.sections) || raw.sections.length === 0) {
    problems.push('sections doit être une liste non vide de { "id": …, "variant": … }')
  } else {
    raw.sections.forEach((entry, position) => {
      const choice = readSection(entry, position, problems)
      if (!choice) return
      if (sections.some((known) => known.id === choice.id)) {
        problems.push(`la section "${choice.id}" apparaît deux fois`)
        return
      }
      sections.push(choice)
    })
  }

  if (problems.length > 0) throw new SiteConfigError(rules.source, problems)
  return { logo: raw.logo as LogoId, sections }
}

export function chosenVariant(config: SiteConfig, section: SectionId): VariantId {
  return config.sections.find((choice) => choice.id === section)?.variant ?? 'A'
}
