import type { LogoColors, LogoDefinition, LogoPalette } from '@saas-blueprint/site-kit/logo'

const ORANGE = '#d65a1f'
const HEX = 'M26 10 45.05 21V43L26 54 6.95 43V21Z'
const NUT = 'M0-5 4.33-2.5V2.5L0 5-4.33 2.5V-2.5Z'

export const palette: LogoPalette = {
  light: { ink: '#121212', sub: '#55524e', background: '#f4f4f0' },
  dark: { ink: '#f4f4f0', sub: '#a9a8a2', background: '#121212' },
}

type Mark = (colors: LogoColors) => string

const marks = {
  wire: ({ ink }) =>
    `<g fill="none" stroke-linecap="square"><path d="${HEX}" stroke="${ink}" stroke-width="1.4"/><circle cx="26" cy="32" r="10" stroke="${ORANGE}" stroke-width="1.6"/><path d="M23 27V37H30" stroke="${ink}" stroke-width="1.6"/></g>`,
  lake: ({ ink }) =>
    `<g fill="none" stroke-linecap="round"><path d="${HEX}" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/><path d="M14 28q3-2.4 6 0t6 0 6 0 6 0M14 33.5q3-2.4 6 0t6 0 6 0 6 0M14 39q3-2.4 6 0t6 0 6 0 6 0" stroke="${ORANGE}" stroke-width="1.5"/></g>`,
  house: ({ background }) =>
    `<path d="${HEX}" fill="${ORANGE}"/><path d="M17.5 41V30.5L26 22.5 34.5 30.5V41Z" fill="${background}"/>`,
  cube: ({ ink }) =>
    `<path d="M26 10 45.05 21 26 32 6.95 21Z" fill="${ORANGE}"/><path d="M6.95 21 26 32V54L6.95 43Z" fill="${ink}"/><path d="M45.05 21 26 32V54L45.05 43Z" fill="${ink}" opacity=".55"/>`,
  thread: ({ ink }) =>
    `<g fill="none"><path d="${HEX}" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/><circle cx="26" cy="32" r="13" stroke="${ink}" stroke-width=".7"/><circle cx="26" cy="32" r="10.2" stroke="${ink}" stroke-width=".7"/><circle cx="26" cy="32" r="7.4" stroke="${ink}" stroke-width=".7"/></g><circle cx="26" cy="32" r="3.4" fill="${ORANGE}"/>`,
  monogram: ({ ink }) =>
    `<g fill="none" stroke-width="2.4"><path d="${HEX}" stroke="${ink}" stroke-width="1.2" stroke-linejoin="round"/><path d="M16 22V42H26" stroke="${ink}"/><path d="M36.5 25.5A9 9 0 1 0 36.5 38.5" stroke="${ORANGE}"/></g>`,
} satisfies Record<string, Mark>

const lettering = ({ ink, sub }: LogoColors) =>
  `<text x="64" y="34" font-family="Inter Tight" font-weight="500" font-size="27" letter-spacing="4.5" fill="${ink}">LÉMAN</text><text x="65" y="49.5" font-family="DM Sans" font-size="8.6" letter-spacing="5" fill="${sub}">CONSTRUCTION</text>`

const markLogo = (name: string, description: string, mark: Mark): LogoDefinition => ({
  name,
  description,
  lockup: (colors) =>
    `<svg viewBox="0 0 228 64" role="img" aria-label="Léman Construction">${mark(colors)}${lettering(colors)}</svg>`,
  icon: (colors) => `<svg viewBox="2 6 48 52" aria-hidden="true">${mark(colors)}</svg>`,
})

const seal = ({ ink, sub }: LogoColors) =>
  `<svg viewBox="0 0 100 100" role="img" aria-label="Léman Construction"><g fill="none" stroke="${ink}"><path d="M50 3 90.7 26.5V73.5L50 97 9.3 73.5V26.5Z" stroke-width="1.3"/><path d="M50 10 84.6 30V70L50 90 15.4 70V30Z" stroke-width=".6"/></g><text x="50" y="33" text-anchor="middle" font-family="DM Sans" font-size="7" letter-spacing="2" fill="${ORANGE}">2017</text><text x="51" y="55" text-anchor="middle" font-family="Inter Tight" font-weight="600" font-size="15" letter-spacing="1.6" fill="${ink}">LÉMAN</text><text x="51" y="64" text-anchor="middle" font-family="DM Sans" font-size="4.6" letter-spacing="1.7" fill="${sub}">CONSTRUCTION</text><text x="50" y="76" text-anchor="middle" font-family="DM Sans" font-size="5.6" letter-spacing="2" fill="${sub}">SERVION</text></svg>`

export const logos = {
  current: {
    name: 'Version actuelle',
    description: "L'écrou orange plein avec un L, le logo des prototypes.",
    lockup: ({ ink, sub }) =>
      `<svg viewBox="0 0 200 52" role="img" aria-label="Léman Construction"><path d="M24 4 43 15v22L24 48 5 37V15z" fill="${ORANGE}"/><circle cx="24" cy="26" r="11.5" fill="#121212"/><path d="M19.5 19.5h4.4v9.6h7v4.2H19.5z" fill="#f4f4f0"/><text x="56" y="31" font-family="Inter Tight" font-weight="600" font-size="30" letter-spacing="-1" fill="${ink}">Léman</text><text x="57" y="46" font-family="DM Sans" font-size="12.5" fill="${sub}">Construction</text></svg>`,
    icon: () =>
      `<svg viewBox="4 3 40 46" aria-hidden="true"><path d="M24 4 43 15v22L24 48 5 37V15z" fill="${ORANGE}"/><circle cx="24" cy="26" r="11.5" fill="#121212"/><path d="M19.5 19.5h4.4v9.6h7v4.2H19.5z" fill="#f4f4f0"/></svg>`,
  },
  'wire-nut': markLogo(
    'Écrou filaire',
    "L'écrou redessiné au trait fin, le trou en orange et un L discret au centre. Technique, mais léger.",
    marks.wire
  ),
  'nut-lake': markLogo(
    'Écrou et lac',
    "Trois vagues orange dans l'écrou : le savoir-faire du chantier au bord du Léman.",
    marks.lake
  ),
  'house-hole': markLogo(
    'Le trou en maison',
    "Un écrou plein dont le trou a la forme d'une maison. On le lit en une seconde, même en tout petit.",
    marks.house
  ),
  'iso-block': markLogo(
    'Bloc isométrique',
    "L'hexagone devient un cube vu de trois quarts, le dessus en orange : un volume, un bâtiment, une pièce de construction.",
    marks.cube
  ),
  thread: markLogo(
    'Filetage',
    'Les cercles du filetage, comme une coupe technique. Le plus élégant au trait, à garder pour un usage assez grand.',
    marks.thread
  ),
  'lc-monogram': markLogo(
    'Monogramme LC',
    "L et C dans l'hexagone, le C en orange. Fonctionne seul comme tampon, en-tête ou icône d'app.",
    marks.monogram
  ),
  'nut-accent': {
    name: 'Accent en écrou',
    description: "Pas de pictogramme : l'accent du É devient un petit écrou orange. Le plus discret et le plus chic.",
    lockup: ({ ink, sub }) =>
      `<svg viewBox="0 0 210 64" role="img" aria-label="Léman Construction" data-fit="accent" data-fit-font='600 40px "Inter Tight"'><text class="t" x="2" y="46" font-family="Inter Tight" font-weight="600" font-size="40" letter-spacing="3" fill="${ink}">LEMAN</text><path class="h" d="${NUT}" fill="${ORANGE}" transform="translate(39 18)"/><text x="3" y="61" font-family="DM Sans" font-size="8.6" letter-spacing="5.6" fill="${sub}">CONSTRUCTION</text></svg>`,
    icon: () => `<svg viewBox="-6 -6 12 12" aria-hidden="true"><path d="${NUT}" fill="${ORANGE}"/></svg>`,
  },
  'full-stop': {
    name: 'Point final',
    description: '« léman » en minuscules serrées, signé d’un écrou orange. Ton direct et moderne, proche du prototype.',
    lockup: ({ ink, sub }) =>
      `<svg viewBox="0 0 200 64" role="img" aria-label="Léman Construction" data-fit="point" data-fit-font='600 46px "Inter Tight"'><text class="t" x="2" y="42" font-family="Inter Tight" font-weight="600" font-size="46" letter-spacing="-1.5" fill="${ink}">léman</text><path class="h" d="M0-5.5 4.76-2.75V2.75L0 5.5-4.76 2.75V-2.75Z" fill="${ORANGE}" transform="translate(150 37)"/><text x="4" y="60" font-family="DM Sans" font-size="11" letter-spacing=".5" fill="${sub}">construction</text></svg>`,
    icon: ({ ink }) =>
      `<svg viewBox="0 0 40 40" aria-hidden="true"><text x="2" y="31" font-family="Inter Tight" font-weight="600" font-size="34" fill="${ink}">l</text><path d="M22 26.5 26.76 29.25V34.75L22 37.5 17.24 34.75V29.25Z" fill="${ORANGE}"/></svg>`,
  },
  'hex-seal': {
    name: 'Sceau hexagonal',
    description: 'Un cachet en hexagone avec le nom, le lieu et l’année. Pour les documents, les bâches de chantier et les réseaux.',
    lockup: seal,
    icon: (colors) => seal({ ...colors, sub: colors.ink }),
  },
} satisfies Record<string, LogoDefinition>

export type LogoId = keyof typeof logos
export const logoIds = Object.keys(logos) as LogoId[]
