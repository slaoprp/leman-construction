import { all } from './dom'

function onClick(selector: string, handler: (trigger: HTMLElement) => void): void {
  document.addEventListener('click', (event) => {
    const trigger = (event.target as Element).closest<HTMLElement>(selector)
    if (trigger) handler(trigger)
  })
}

function toggleAccordion(question: HTMLElement): void {
  const item = question.closest<HTMLElement>('.acc-i')
  const group = item?.parentElement
  if (!item || !group) return
  const wasOpen = item.classList.contains('open')
  if (group.dataset.single !== undefined) {
    all(':scope>.acc-i', group).forEach((sibling) => {
      sibling.classList.remove('open')
      sibling.querySelector('.acc-q')?.setAttribute('aria-expanded', 'false')
    })
  }
  item.classList.toggle('open', !wasOpen)
  question.setAttribute('aria-expanded', String(!wasOpen))
}

function scrollTrack(button: HTMLElement): void {
  const track = button.closest('.v')?.querySelector<HTMLElement>('.car')
  if (!track) return
  track.scrollBy({ left: Number(button.dataset.scroll) * track.clientWidth * 0.8, behavior: 'smooth' })
}

function filterProjects(button: HTMLElement): void {
  const scope = button.closest('.v')
  if (!scope) return
  const wanted = button.dataset.flt
  all('[data-flt]', scope).forEach((other) => other.classList.toggle('cur', other === button))
  all('.pc[data-c]', scope).forEach((card) => card.classList.toggle('hide', wanted !== 'Tout' && card.dataset.c !== wanted))
}

function pickSlot(button: HTMLElement): void {
  all('[data-slot]', button.parentElement ?? document).forEach((slot) => slot.classList.toggle('on', slot === button))
}

function bindDemoForms(): void {
  document.addEventListener('submit', (event) => {
    const form = (event.target as Element).closest<HTMLFormElement>('form[data-thanks]')
    if (!form) return
    event.preventDefault()
    const label = form.querySelector('[type=submit] [data-label]') ?? form.querySelector('[type=submit]')
    if (label) label.textContent = form.dataset.thanks ?? ''
  })
}

export function bindInteractions(): void {
  onClick('.acc-q', toggleAccordion)
  onClick('[data-scroll]', scrollTrack)
  onClick('[data-flt]', filterProjects)
  onClick('[data-slot]', pickSlot)
  bindDemoForms()
}
