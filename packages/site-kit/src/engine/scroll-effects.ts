import { all } from './dom'

const ease = (t: number) => 1 - Math.pow(1 - t, 3)
const clamp = (value: number) => Math.min(1, Math.max(0, value))

const CASCADE_TOP = 110
const CASCADE_BOTTOM = 24

function fitCascade({ section, cards }: { section: HTMLElement; cards: HTMLElement[] }): void {
  const stage = section.querySelector<HTMLElement>('.dg-st')
  const last = cards[cards.length - 1]
  if (!stage || !last || cards.length < 2) return
  const room = stage.clientHeight - CASCADE_TOP - CASCADE_BOTTOM - last.offsetHeight
  const step = Math.max(0, Math.min(innerHeight * 0.17, room / (cards.length - 1)))
  section.style.setProperty('--dg-step', `${step}px`)
}

function runCascade(isStatic: boolean): void {
  all('[data-dg]').forEach((section) => {
    const cards = all('.dc', section)
    if (isStatic) {
      cards.forEach((card) => (card.style.transform = ''))
      return
    }
    fitCascade({ section, cards })
    const rect = section.getBoundingClientRect()
    if (!rect.height) return
    const progress = clamp(-rect.top / (rect.height - innerHeight))
    cards.forEach((card, index) => {
      const t = ease(clamp((progress * 0.87 - (index - 1) * 0.26) / 0.26))
      card.style.transform = `translate(${(1 - t) * -38}vw,${(1 - t) * 105}vh)`
    })
  })
}

export function bindScrollEffects(): void {
  const header = document.querySelector('.hdr')
  const layers = all('[data-par]')
  const staticCascade = matchMedia('(max-width:980px),(prefers-reduced-motion:reduce)')
  let frame = 0

  const update = () => {
    frame = 0
    header?.classList.toggle('scrolled', scrollY > 40)
    layers.forEach((layer) => {
      const rect = layer.parentElement?.getBoundingClientRect()
      if (!rect || rect.bottom < 0 || rect.top > innerHeight) return
      const shift = (rect.top + rect.height / 2 - innerHeight / 2) * -Number(layer.dataset.par)
      layer.style.transform = `translateY(${shift}px) scale(1.12)`
    })
    runCascade(staticCascade.matches)
  }
  const request = () => {
    if (!frame) frame = requestAnimationFrame(update)
  }

  addEventListener('scroll', request, { passive: true })
  addEventListener('resize', request)
  addEventListener('hashchange', () => window.setTimeout(request, 50))
  document.addEventListener('click', () => window.setTimeout(request, 50))
  update()
}
