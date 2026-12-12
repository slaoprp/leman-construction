export interface LogoColors {
  ink: string
  sub: string
  background: string
}

export interface LogoPalette {
  light: LogoColors
  dark: LogoColors
}

export interface LogoDefinition {
  name: string
  description: string
  lockup: (colors: LogoColors) => string
  icon: (colors: LogoColors) => string
}

export type LogoTone = keyof LogoPalette
export type LogoKind = 'lockup' | 'icon'
