import type { LogoColors, LogoDefinition, LogoPalette } from '@saas-blueprint/site-kit/logo'

const YELLOW = '#ffbf1e'
const BLACK = '#111'

export const palette: LogoPalette = {
  light: { ink: '#000', sub: '#555', background: '#fff' },
  dark: { ink: '#fff', sub: YELLOW, background: '#000' },
}

type Mark = (colors: LogoColors) => string

function bricks({ ink }: LogoColors): string {
  let markup = ''
  for (let row = 0; row < 6; row++) {
    const y = 8 + row * 8
    const offset = row % 2 ? -7 : 0
    for (let x = 2 + offset; x < 50; x += 16) {
      const left = Math.max(2, x)
      const right = Math.min(50, x + 14)
      if (right - left < 3) continue
      const isLetter = left < 18 || row >= 4
      markup += `<rect x="${left}" y="${y}" width="${right - left}" height="6.4" fill="${isLetter ? YELLOW : ink}" ${isLetter ? '' : 'opacity=".14"'}/>`
    }
  }
  return markup
}

const marks = {
  plain: () => `<rect x="2" y="8" width="48" height="48" fill="${YELLOW}"/><path d="M13 17h7.5v23.5H39V48H13z" fill="${BLACK}"/>`,
  brick: bricks,
  steps: ({ ink }) =>
    `<rect x="2" y="40" width="15" height="16" fill="${ink}" opacity=".45"/><rect x="18.5" y="26" width="15" height="30" fill="${ink}"/><rect x="35" y="10" width="15" height="46" fill="${YELLOW}"/>`,
  square: () =>
    `<rect x="2" y="8" width="48" height="48" fill="${YELLOW}"/><path d="M11 16h8v25h22v8H11z" fill="${BLACK}"/><path d="M11 21h4M11 26h4M11 31h4M11 36h4M24 49v-4M29 49v-4M34 49v-4M39 49v-4" stroke="${YELLOW}" stroke-width="1"/>`,
  plumb: ({ ink }) =>
    `<rect x="4" y="10" width="44" height="44" fill="none" stroke="${ink}" stroke-width="2.6"/><path d="M26 10V35" stroke="${ink}" stroke-width="1.1"/><path d="M20.5 35H31.5L26 46.5Z" fill="${YELLOW}"/>`,
  interlocked: ({ ink }) => `<path d="M2 8H50V18H12V56H2Z" fill="${YELLOW}"/><path d="M50 22V56H16V46H40V22Z" fill="${ink}"/>`,
  monogram: () =>
    `<rect x="2" y="8" width="48" height="48" fill="${YELLOW}"/><text x="26" y="43" text-anchor="middle" font-family="Phudu" font-weight="600" font-size="32" letter-spacing="-1" fill="${BLACK}">LC</text>`,
} satisfies Record<string, Mark>

const lettering = ({ ink, sub }: LogoColors) =>
  `<text x="62" y="39" font-family="Phudu" font-weight="600" font-size="38" letter-spacing=".5" fill="${ink}">LÉMAN</text><text x="63" y="53" font-family="Momo Trust Sans" font-size="8.4" letter-spacing="4.3" fill="${sub}">CONSTRUCTION SA</text>`

const markLogo = (name: string, description: string, mark: Mark): LogoDefinition => ({
  name,
  description,
  lockup: (colors) =>
    `<svg viewBox="0 0 220 64" role="img" aria-label="Léman Construction SA">${mark(colors)}${lettering(colors)}</svg>`,
  icon: (colors) => `<svg viewBox="0 6 52 52" aria-hidden="true">${mark(colors)}</svg>`,
})

function stamp({ ink }: LogoColors): string {
  const id = `sq${ink.replace('#', '')}`
  const block = marks.plain().replace('x="2" y="8"', 'x="0" y="2"').replace('M13 17', 'M11 11')
  return `<svg viewBox="0 0 100 100" role="img" aria-label="Léman Construction SA"><defs><path id="${id}" d="M9 9H91V91H9Z"/></defs><rect x="2" y="2" width="96" height="96" fill="none" stroke="${ink}" stroke-width="1.6"/><rect x="15" y="15" width="70" height="70" fill="none" stroke="${ink}" stroke-width=".6"/><text font-family="Momo Trust Sans" font-size="6" fill="${ink}" dy="2"><textPath href="#${id}" textLength="322" lengthAdjust="spacing">LÉMAN CONSTRUCTION SA · SERVION · 2017 ·</textPath></text><g transform="translate(26 24) scale(1)">${block}</g></svg>`
}

export const logos = {
  current: {
    name: 'Version actuelle',
    description: 'Le carré jaune, le L et trois barres de graphique, le logo des prototypes.',
    lockup: ({ ink, sub }) =>
      `<svg viewBox="0 0 228 56" role="img" aria-label="Léman Construction SA"><rect y="4" width="48" height="48" fill="${YELLOW}"/><path d="M10 13h8v22h22v8H10z" fill="#000"/><rect x="22" y="28" width="5" height="7" fill="#000"/><rect x="29" y="22" width="5" height="13" fill="#000"/><rect x="36" y="15" width="5" height="20" fill="#000"/><text x="60" y="38" font-family="Phudu" font-weight="600" font-size="40" letter-spacing="-1" fill="${ink}">LÉMAN</text><text x="61" y="52" font-family="Momo Trust Sans" font-size="10.5" letter-spacing="3.2" fill="${sub}">CONSTRUCTION SA</text></svg>`,
    icon: () =>
      `<svg viewBox="0 4 48 48" aria-hidden="true"><rect y="4" width="48" height="48" fill="${YELLOW}"/><path d="M10 13h8v22h22v8H10z" fill="#000"/><rect x="22" y="28" width="5" height="7" fill="#000"/><rect x="29" y="22" width="5" height="13" fill="#000"/><rect x="36" y="15" width="5" height="20" fill="#000"/></svg>`,
  },
  'plain-block': markLogo('Bloc épuré', 'Le carré jaune et le L seul, sans les barres de graphique. Plus calme, plus sûr de lui.', marks.plain),
  brickwork: markLogo('Appareillage', 'Un L monté en briques décalées, comme un vrai mur. Le métier se voit dans le dessin.', marks.brick),
  'three-steps': markLogo('Trois marches', 'Trois blocs qui montent, le dernier en jaune : du gros œuvre à la finition.', marks.steps),
  'mason-square': markLogo("L'équerre", "Le L devient l'équerre du maçon, avec ses graduations. Précision et outil.", marks.square),
  'plumb-line': markLogo(
    'Fil à plomb',
    "Un cadre noir et un fil à plomb jaune : le chantier d'aplomb. Le plus élégant de la série.",
    marks.plumb
  ),
  interlocked: markLogo(
    'Deux blocs emboîtés',
    "Deux L qui forment un carré : le client et l'entreprise, ou le gros œuvre et les finitions.",
    marks.interlocked
  ),
  'site-plate': {
    name: 'Plaque de chantier',
    description:
      'Sans pictogramme : LÉMAN sur une plaque jaune, comme un panneau de chantier. Très lisible sur une bâche ou un véhicule.',
    lockup: ({ sub }) =>
      `<svg viewBox="0 0 190 66" role="img" aria-label="Léman Construction SA"><rect x="0" y="2" width="186" height="46" fill="${YELLOW}"/><text x="7" y="42" font-family="Phudu" font-weight="600" font-size="48" textLength="172" lengthAdjust="spacing" fill="${BLACK}">LÉMAN</text><text x="4" y="61" font-family="Momo Trust Sans" font-size="8.6" textLength="178" lengthAdjust="spacing" fill="${sub}">CONSTRUCTION SA</text></svg>`,
    icon: () =>
      `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="4" y="4" width="32" height="32" fill="${YELLOW}"/><text x="20" y="31" text-anchor="middle" font-family="Phudu" font-weight="600" font-size="30" fill="${BLACK}">L</text></svg>`,
  },
  'lc-monogram': markLogo('Monogramme LC', "LC dans le carré jaune. Le plus simple à décliner : casques, tampons, icône d'app.", marks.monogram),
  'square-stamp': {
    name: 'Tampon carré',
    description: "Un cachet carré avec le nom, le lieu et l'année autour du bloc. Pour les devis et les documents.",
    lockup: stamp,
    icon: stamp,
  },
} satisfies Record<string, LogoDefinition>

export type LogoId = keyof typeof logos
export const logoIds = Object.keys(logos) as LogoId[]
