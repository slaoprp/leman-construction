import { all } from './dom'
import type { Revealer } from './reveal'

export interface PreviewOptions {
  label: string
  logo: string
  revealer: Revealer
}

type Choices = Record<string, string>

function readHash(): Choices {
  const choices: Choices = {}
  location.hash
    .slice(1)
    .split('&')
    .forEach((pair) => {
      const [key, value] = pair.split('=')
      if (key && value) choices[key] = value
    })
  return choices
}

function writeHash(choices: Choices): void {
  const hash = Object.entries(choices)
    .map(([key, value]) => `${key}=${value}`)
    .join('&')
  history.replaceState(null, '', `#${hash}`)
}

function button(label: string, data: Record<string, string>): string {
  const attributes = Object.entries(data)
    .map(([key, value]) => ` data-${key}="${value}"`)
    .join('')
  return `<button type="button"${attributes}>${label}</button>`
}

export function startPreview(options: PreviewOptions): void {
  const choices = readHash()
  const sections = all('section.sec').filter((section) => all(':scope>.v', section).length > 1)

  const show = (section: HTMLElement, wanted: string, isUserChoice: boolean) => {
    const variants = all(':scope>.v', section)
    const variant = variants.some((candidate) => candidate.dataset.v === wanted) ? wanted : (variants[0]?.dataset.v ?? 'A')
    variants.forEach((candidate) => {
      const isShown = candidate.dataset.v === variant
      candidate.hidden = !isShown
      if (isShown) options.revealer.arm(candidate)
      else all<HTMLVideoElement>('video', candidate).forEach((video) => video.pause())
    })
    all('.vsw button', section).forEach((other) => other.classList.toggle('on', other.dataset.v === variant))
    const current = variants.find((candidate) => candidate.dataset.v === variant)
    const caption = section.querySelector('.vsw span')
    if (caption) caption.textContent = `${section.dataset.name}${current?.dataset.t ? ` · ${current.dataset.t}` : ''}`
    choices[section.dataset.sec ?? ''] = variant
    if (isUserChoice) writeHash(choices)
  }

  sections.forEach((section) => {
    const bar = document.createElement('div')
    bar.className = 'vsw'
    bar.innerHTML =
      '<span></span>' + all(':scope>.v', section).map((variant) => button(variant.dataset.v ?? '', { v: variant.dataset.v ?? '' })).join('')
    section.prepend(bar)
    bar.addEventListener('click', (event) => {
      const choice = (event.target as Element).closest<HTMLElement>('button')
      if (choice) show(section, choice.dataset.v ?? 'A', true)
    })
    show(section, choices[section.dataset.sec ?? ''] ?? section.dataset.pick ?? 'A', false)
  })
  all('section:not(.sec),header,footer').forEach((part) => options.revealer.arm(part))

  const copyConfig = async (trigger: HTMLElement) => {
    const config = {
      $schema: './site.config.schema.json',
      logo: options.logo,
      sections: sections.map((section) => ({ id: section.dataset.sec, variant: choices[section.dataset.sec ?? ''] })),
    }
    await navigator.clipboard.writeText(`${JSON.stringify(config, null, 2)}\n`)
    trigger.textContent = 'Configuration copiée'
  }

  const panel = document.createElement('div')
  panel.className = 'pbar'
  panel.innerHTML =
    `<b>${options.label}</b><span class="pb-set">${['A', 'B', 'C'].map((v) => button(`Tout ${v}`, { all: v })).join('')}</span>` +
    button('Copier la configuration', { copy: '1' }) +
    button('Masquer les sélecteurs', { hide: '1' })
  document.body.append(panel)
  panel.addEventListener('click', (event) => {
    const trigger = (event.target as Element).closest<HTMLElement>('button')
    if (!trigger) return
    if (trigger.dataset.all) sections.forEach((section) => show(section, trigger.dataset.all ?? 'A', true))
    else if (trigger.dataset.copy) copyConfig(trigger).catch(() => (trigger.textContent = 'Copie refusée par le navigateur'))
    else {
      document.body.classList.toggle('proto-off')
      trigger.textContent = document.body.classList.contains('proto-off') ? 'Afficher les sélecteurs' : 'Masquer les sélecteurs'
    }
  })
}
