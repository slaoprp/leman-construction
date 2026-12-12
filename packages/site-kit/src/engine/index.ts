import { bindInteractions } from './interactions'
import { fitLogos } from './logo-fit'
import { startPreview } from './preview'
import { createRevealer } from './reveal'
import { bindScrollEffects } from './scroll-effects'
import { splitText } from './split-text'
import { initSliders } from './slider'

export interface EngineOptions {
  preview?: { label: string; logo: string }
}

export function startEngine(options: EngineOptions = {}): void {
  const revealer = createRevealer()
  splitText()
  initSliders()
  if (options.preview) startPreview({ ...options.preview, revealer })
  else revealer.arm(document)
  bindInteractions()
  bindScrollEffects()
  fitLogos()
  requestAnimationFrame(() => document.body.classList.add('in'))
}

export { fitLogos }

export function startEngineFromPage(): void {
  const { previewLabel, logo } = document.body.dataset
  startEngine(previewLabel ? { preview: { label: previewLabel, logo: logo ?? '' } } : {})
}
