import { all } from './dom'

function fitAccent(svg: SVGSVGElement): void {
  const text = svg.querySelector<SVGTextElement>('.t')
  const nut = svg.querySelector('.h')
  if (!text || !nut) return
  const letter = text.getExtentOfChar(1)
  nut.setAttribute('transform', `translate(${letter.x + letter.width / 2 - 1.5} ${letter.y + 3})`)
}

function fitPoint(svg: SVGSVGElement): void {
  const text = svg.querySelector<SVGTextElement>('.t')
  const nut = svg.querySelector('.h')
  if (!text || !nut) return
  nut.setAttribute('transform', `translate(${text.getEndPositionOfChar(4).x + 4} 37)`)
}

function fitRoof(svg: SVGSVGElement): void {
  const head = svg.querySelector<SVGTextElement>('.p1')
  const roof = svg.querySelector('.ga')
  const tail = svg.querySelector<SVGTextElement>('.p2')
  const line = svg.querySelector<SVGTextElement>('.p3')
  if (!head || !roof || !tail || !line) return
  const start = 4 + head.getComputedTextLength() + 1
  roof.setAttribute('transform', `translate(${start} 0)`)
  tail.setAttribute('x', String(start + 34))
  const end = start + 34 + tail.getComputedTextLength()
  line.setAttribute('x', '4')
  line.setAttribute('textLength', String(end - 8))
  line.setAttribute('lengthAdjust', 'spacing')
  svg.setAttribute('viewBox', `0 0 ${end + 4} 64`)
}

const FITTERS: Record<string, (svg: SVGSVGElement) => void> = { accent: fitAccent, point: fitPoint, roof: fitRoof }

export function fitLogos(): void {
  all<SVGSVGElement>('svg[data-fit]').forEach((svg) => {
    const fit = FITTERS[svg.dataset.fit ?? '']
    if (!fit) return
    const font = svg.dataset.fitFont
    const loaded = font ? document.fonts.load(font) : Promise.resolve([])
    loaded.then(() => document.fonts.ready).then(() => fit(svg))
  })
}
