import { all } from './dom'
import { restartSlider } from './slider'

const COUNT_DURATION = 1600

function countUp(counter: HTMLElement): void {
  if (counter.dataset.done) return
  counter.dataset.done = '1'
  const raw = counter.dataset.count ?? '0'
  const target = Number(raw)
  const decimals = (raw.split('.')[1] ?? '').length
  const isPlainInteger = counter.hasAttribute('data-raw')
  const startedAt = performance.now()
  const frame = (now: number) => {
    const progress = Math.min(1, (now - startedAt) / COUNT_DURATION)
    const value = target * (1 - Math.pow(1 - progress, 3))
    counter.textContent = isPlainInteger
      ? String(Math.round(value))
      : value.toLocaleString('fr-CH', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
    if (progress < 1) requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}

function startCounters(element: HTMLElement): void {
  const counters = all('[data-count]', element)
  if (element.matches('[data-count]')) counters.push(element)
  counters.forEach(countUp)
}

function playMuted(video: HTMLVideoElement): void {
  video.play().catch(() => {
    video.controls = true
  })
}

export interface Revealer {
  arm: (root: ParentNode) => void
}

export function createRevealer(): Revealer {
  const waiting = new WeakMap<Element, Set<HTMLElement>>()
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        observer.unobserve(entry.target)
        const targets = waiting.get(entry.target) ?? new Set([entry.target as HTMLElement])
        waiting.delete(entry.target)
        targets.forEach((element) => {
          element.classList.add('rin')
          startCounters(element)
        })
      })
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
  )

  const watch = (element: HTMLElement) => {
    const isClipped = element.matches('[data-r=clip],[data-r=wipe]') && element.parentElement
    const target = isClipped ? (element.parentElement as HTMLElement) : element
    const group = waiting.get(target) ?? new Set<HTMLElement>()
    group.add(element)
    waiting.set(target, group)
    observer.observe(target)
  }

  const arm = (root: ParentNode) => {
    all('[data-r],.imr', root).forEach((element) => {
      element.classList.remove('rin')
      watch(element)
    })
    all('[data-count]', root).forEach((counter) => {
      delete counter.dataset.done
      counter.textContent = '0'
      if (!counter.closest('[data-r],.imr')) watch(counter)
    })
    all<HTMLVideoElement>('video[autoplay]', root).forEach(playMuted)
    all('[data-slider]', root).forEach(restartSlider)
  }

  return { arm }
}
