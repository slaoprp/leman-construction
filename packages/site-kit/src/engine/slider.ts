import { all } from './dom'

const controls = new WeakMap<HTMLElement, (index: number) => void>()

export function restartSlider(slider: HTMLElement): void {
  controls.get(slider)?.(0)
}

function bindSlider(slider: HTMLElement): void {
  const interval = Number(slider.dataset.slider) || 0
  const count = new Set(all('[data-slide]', slider).map((slide) => slide.dataset.slide)).size
  if (count === 0) return
  let current = 0
  let timer: number | undefined

  const go = (index: number) => {
    current = (index + count) % count
    all('[data-slide],[data-dot]', slider).forEach((item) => {
      const position = Number(item.dataset.slide ?? item.dataset.dot)
      const isCurrent = position === current
      if (isCurrent && item.classList.contains('cur') && item.hasAttribute('data-dot')) {
        item.classList.remove('cur')
        void item.offsetWidth
      }
      item.classList.toggle('cur', isCurrent)
      item.classList.toggle('past', position < current)
    })
    slider.style.setProperty('--i', String(current))
    slider.style.setProperty('--ms', `${interval}ms`)
    window.clearTimeout(timer)
    if (!interval) return
    timer = window.setTimeout(() => {
      if (slider.offsetParent) go(current + 1)
      else timer = window.setTimeout(() => go(current), 1000)
    }, interval)
  }

  controls.set(slider, go)
  slider.addEventListener('click', (event) => {
    const trigger = (event.target as Element).closest<HTMLElement>('[data-dot],[data-prev],[data-next]')
    if (!trigger || !slider.contains(trigger)) return
    if (trigger.hasAttribute('data-prev')) go(current - 1)
    else if (trigger.hasAttribute('data-next')) go(current + 1)
    else go(Number(trigger.dataset.dot))
  })
  slider.addEventListener('mouseover', (event) => {
    const dot = (event.target as Element).closest<HTMLElement>('[data-hover][data-dot]')
    if (dot && Number(dot.dataset.dot) !== current) go(Number(dot.dataset.dot))
  })
  go(0)
}

export function initSliders(root: ParentNode = document): void {
  all('[data-slider]', root).forEach(bindSlider)
}
