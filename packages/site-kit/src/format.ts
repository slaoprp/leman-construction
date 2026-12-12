export function twoDigits(index: number): string {
  return String(index + 1).padStart(2, '0')
}

export function delay(seconds: number): Record<string, string> {
  return { '--d': `${Math.round(seconds * 1000) / 1000}s` }
}
