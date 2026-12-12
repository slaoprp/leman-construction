import type { LogoColors, LogoDefinition, LogoPalette } from '@saas-blueprint/site-kit/logo'

const SERIF = 'Cormorant Garamond'
const SANS = 'Geist'

export const palette: LogoPalette = {
  light: { ink: '#111', sub: '#8a877f', background: '#fff' },
  dark: { ink: '#f3f1ea', sub: '#8f8c84', background: '#000' },
}

type Mark = (colors: LogoColors) => string

const marks = {
  current: ({ ink }) =>
    `<g fill="none" stroke="${ink}" stroke-width="2.4" stroke-linejoin="miter"><path d="M4 26 24 8 44 26"/><path d="M10 21v15M38 21v15M20 36v-9h8v9"/><path d="M4 43q5-4 10 0t10 0 10 0 10 0" stroke-linecap="round"/></g>`,
  reflection: ({ ink }) =>
    `<g fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round"><path d="M6 28 26 10 46 28" stroke-width="1.7"/><path d="M0 33H52" stroke-width="1"/><path d="M6 38 26 56 46 38" stroke-width="1" opacity=".38" stroke-dasharray="2 3"/></g>`,
  monogram: ({ ink }) =>
    `<g fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round"><circle cx="26" cy="32" r="23" stroke-width="1.1"/><path d="M13 30 26 17 39 30" stroke-width="1.7"/><path d="M20 26V41H33" stroke-width="1.7"/><path d="M15 47q2.75-2.2 5.5 0t5.5 0 5.5 0 5.5 0" stroke-width="1.1"/></g>`,
  solid: ({ ink, background }) =>
    `<path d="M6 30 26 10 46 30V54H6Z" fill="${ink}"/><g stroke="${background}" fill="none"><path d="M4 39H48" stroke-width="1"/><path d="M4 44.5H48" stroke-width="1.7"/><path d="M4 50.5H48" stroke-width="2.6"/></g>`,
  window: ({ ink }) =>
    `<g fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 56V26L26 8 44 26V56Z" stroke-width="1.3"/><circle cx="26" cy="33" r="5.5" stroke-width="1.2"/><path d="M13 44H39M16.5 48.5H35.5M20 53H32" stroke-width="1.2"/></g>`,
  line: ({ ink }) =>
    `<path d="M0 46q3.25-3 6.5 0t6.5 0L26 12 39 46q3.25 3 6.5 0t6.5 0" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
  alps: ({ ink }) =>
    `<g fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round"><path d="M0 34 11 24 17 29 30 14 37 21 41 18 52 34" stroke-width=".9" opacity=".45"/><path d="M12 36 26 23 40 36" stroke-width="1.8"/><path d="M17 33V44M35 33V44" stroke-width="1.4"/><path d="M2 49H50" stroke-width="1"/><path d="M10 53.5H42" stroke-width="1" opacity=".55"/></g>`,
} satisfies Record<string, Mark>

const serifWord = ({ ink, sub }: LogoColors) =>
  `<text x="66" y="35" font-family="${SERIF}" font-weight="600" font-size="35" letter-spacing="3.5" fill="${ink}">LÉMAN</text><text x="68" y="50" font-family="${SANS}" font-weight="400" font-size="8.4" letter-spacing="4.6" fill="${sub}">CONSTRUCTION</text>`
const sansWord = ({ ink, sub }: LogoColors) =>
  `<text x="68" y="34" font-family="${SANS}" font-weight="400" font-size="27" letter-spacing="6.5" fill="${ink}">LÉMAN</text><text x="69" y="50" font-family="${SANS}" font-weight="400" font-size="8.6" letter-spacing="5.2" fill="${sub}">CONSTRUCTION</text>`

const markLogo = (
  name: string,
  description: string,
  { mark, word }: { mark: Mark; word: (colors: LogoColors) => string }
): LogoDefinition => ({
  name,
  description,
  lockup: (colors) => `<svg viewBox="0 0 230 64" role="img" aria-label="Léman Construction">${mark(colors)}${word(colors)}</svg>`,
  icon: (colors) => `<svg viewBox="-2 2 56 60" aria-hidden="true">${mark(colors)}</svg>`,
})

function seal({ ink }: LogoColors): string {
  const id = `ring${ink.replace('#', '')}`
  return `<svg viewBox="0 0 100 100" role="img" aria-label="Léman Construction"><defs><path id="${id}" d="M50 50m-39 0a39 39 0 1 1 78 0a39 39 0 1 1-78 0"/></defs><g fill="none" stroke="${ink}"><circle cx="50" cy="50" r="47" stroke-width="1"/><circle cx="50" cy="50" r="31" stroke-width=".7"/></g><text font-family="${SANS}" font-size="6.6" letter-spacing="1.4" fill="${ink}"><textPath href="#${id}" textLength="240" lengthAdjust="spacing">LÉMAN CONSTRUCTION · SERVION · DEPUIS 2017 ·</textPath></text><g transform="translate(50 50) scale(.62) translate(-26 -33)">${marks.reflection({ ink, sub: ink, background: '' })}</g></svg>`
}

const ROOF = (ink: string) =>
  `<g class="ga" fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="miter"><path d="M0 40 15 9 30 40" stroke-width="3.2"/><path d="M7 30q2-2 4 0t4 0 4 0 4 0" stroke-width="1.4"/></g>`

export const logos = {
  current: {
    name: 'Version actuelle',
    description: 'Le toit, les murs et la vague du lac au trait, le logo des prototypes.',
    lockup: ({ ink, sub }) =>
      `<svg viewBox="0 0 220 52" role="img" aria-label="Léman Construction">${marks.current({ ink, sub, background: '' })}<text x="58" y="31" font-family="Geist" font-weight="600" font-size="27" fill="${ink}">LÉMAN</text><text x="59" y="46" font-family="Geist" font-size="10.5" letter-spacing="2.8" fill="${sub}">CONSTRUCTION</text></svg>`,
    icon: (colors) => `<svg viewBox="0 2 48 48" aria-hidden="true">${marks.current(colors)}</svg>`,
  },
  reflection: markLogo(
    'Reflet',
    "Le toit et son reflet dans l'eau, séparés par la ligne du lac. Symétrique, calme, lisible en tout petit.",
    { mark: marks.reflection, word: serifWord }
  ),
  monogram: markLogo(
    'Monogramme',
    "Un L tracé comme un mur sous le toit, avec le lac en dessous, le tout dans un cercle : un cachet d'entreprise.",
    { mark: marks.monogram, word: serifWord }
  ),
  'lake-window': markLogo(
    'Fenêtre sur le lac',
    "Le pignon devient un cadre, et à l'intérieur le soleil se couche sur le Léman. La maison comme point de vue.",
    { mark: marks.window, word: serifWord }
  ),
  'solid-gable': markLogo(
    'Pignon plein',
    "Une silhouette pleine que le lac traverse en bas, de plus en plus épais : solide en haut, l'eau qui monte.",
    { mark: marks.solid, word: sansWord }
  ),
  'single-line': markLogo(
    'Trait continu',
    "Un seul trait : l'eau, le faîte, l'eau. Un geste de dessinateur, en Geist léger pour rester proche de la version actuelle.",
    { mark: marks.line, word: sansWord }
  ),
  'alps-lake': markLogo(
    'Alpes et lac',
    "Le toit devant les Alpes savoyardes, au-dessus du Léman : la vue qu'on a depuis Lavaux.",
    { mark: marks.alps, word: serifWord }
  ),
  'ridge-name': {
    name: 'Faîte sur le nom',
    description: 'Le toit coiffe tout le nom et une vague discrète le souligne. Pas de pictogramme : la marque est le mot.',
    lockup: ({ ink, sub }) =>
      `<svg viewBox="0 0 240 84" role="img" aria-label="Léman Construction"><path d="M28 23 120 4 212 23" fill="none" stroke="${ink}" stroke-width="1.3" stroke-linejoin="round"/><text x="125" y="57" text-anchor="middle" font-family="${SERIF}" font-weight="600" font-size="42" letter-spacing="10" fill="${ink}">LÉMAN</text><path d="M68 66H111q2.25-2.5 4.5 0t4.5 0 4.5 0 4.5 0H172" fill="none" stroke="${ink}" stroke-width="1" stroke-linecap="round"/><text x="122.5" y="81" text-anchor="middle" font-family="${SANS}" font-size="8.6" letter-spacing="6" fill="${sub}">CONSTRUCTION</text></svg>`,
    icon: ({ ink }) =>
      `<svg viewBox="0 0 56 40" aria-hidden="true"><path d="M4 16 28 4 52 16" fill="none" stroke="${ink}" stroke-width="2"/><text x="28" y="36" text-anchor="middle" font-family="${SERIF}" font-weight="600" font-size="24" fill="${ink}">L</text></svg>`,
  },
  'roof-a': {
    name: 'Le A en toit',
    description: 'Le A de LÉMAN devient un toit, avec une vague à la place de la barre. Le plus subtil, le plus « maison ».',
    lockup: ({ ink, sub }) =>
      `<svg viewBox="0 0 230 64" role="img" aria-label="Léman Construction" data-fit="roof" data-fit-font='600 44px "${SERIF}"'><text class="p1" x="4" y="40" font-family="${SERIF}" font-weight="600" font-size="44" letter-spacing="4" fill="${ink}">LÉM</text>${ROOF(ink)}<text class="p2" y="40" font-family="${SERIF}" font-weight="600" font-size="44" letter-spacing="4" fill="${ink}">N</text><text class="p3" y="57" font-family="${SANS}" font-size="8.6" letter-spacing="7.1" fill="${sub}">CONSTRUCTION</text></svg>`,
    icon: ({ ink }) => `<svg viewBox="-2 4 34 40" aria-hidden="true">${ROOF(ink).replace(' class="ga"', '')}</svg>`,
  },
  seal: {
    name: 'Sceau',
    description:
      "Le reflet au centre d'un cachet circulaire avec le nom, le lieu et l'année. Pour le chantier, les documents, les réseaux.",
    lockup: seal,
    icon: seal,
  },
} satisfies Record<string, LogoDefinition>

export type LogoId = keyof typeof logos
export const logoIds = Object.keys(logos) as LogoId[]
