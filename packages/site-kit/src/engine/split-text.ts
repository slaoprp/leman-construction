import { all } from './dom'

const SKIP = '.vsw,.pbar,button,a,label,form,footer,blockquote,.acc-q,.acc-a,[data-count],.w,[data-nosplit]'

type SplitMode = 'c' | 'w'

function piece({ text, index, className }: { text: string; index: number; className: string }): HTMLSpanElement {
  const span = document.createElement('span')
  span.className = className
  span.style.setProperty('--k', String(index))
  span.textContent = text
  return span
}

function cut(element: HTMLElement, mode: SplitMode): void {
  if (element.dataset.sp || element.querySelector('.w,[data-count],img,svg,video')) return
  const text = (element.textContent ?? '').replace(/\s+/g, ' ').trim()
  if (!text) return
  let index = 0
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  const nodes: Text[] = []
  while (walker.nextNode()) nodes.push(walker.currentNode as Text)

  nodes.forEach((node) => {
    const fragment = document.createDocumentFragment()
    ;(node.nodeValue ?? '').split(/(\s+)/).forEach((part) => {
      if (!part) return
      if (/^\s+$/.test(part)) {
        fragment.append(' ')
        return
      }
      if (mode === 'w') {
        fragment.append(piece({ text: part, index: Math.min(index++, 50), className: 'sp' }))
        return
      }
      const word = document.createElement('span')
      word.className = 'spw'
      ;[...part].forEach((letter) => word.append(piece({ text: letter, index: Math.min(index++, 60), className: 'sp' })))
      fragment.append(word)
    })
    node.replaceWith(fragment)
  })

  if (mode === 'c') {
    element.setAttribute('aria-label', text)
    all('.spw', element).forEach((word) => word.setAttribute('aria-hidden', 'true'))
  }
  element.dataset.sp = mode
  if (!element.hasAttribute('data-r')) element.setAttribute('data-r', 'fade')
}

export function splitText(): void {
  all('main h1,main h2').forEach((heading) => {
    if (!heading.closest(SKIP)) cut(heading, 'c')
  })
  all('main p[data-r],main [data-split]').forEach((paragraph) => {
    if (!paragraph.closest(SKIP) && (paragraph.textContent ?? '').trim().length > 24) cut(paragraph, 'w')
  })
}
