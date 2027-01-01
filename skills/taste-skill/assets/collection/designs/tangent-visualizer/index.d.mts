export interface Options {
  mode: string
  samples: { left: number; right: number }[]
  source: string
  duration: number
  position: number
  playing: boolean
  gain: number
  response: number
  trail: number
  depth: number
  rings: number
  inner: number
  outer: number
  distribution: number
  angle: number
  aspect: number
  convergence: number
  stroke: number
  opacity: number
  contactX: number
  contactY: number
  soften: number
  sweep: number
  shapeImage: string
  mask: string
  threshold: number
  paper: string
  colors: string[]
  label: string
  interactive: boolean
  showGuide: boolean
  font: string
  leftLabel: string
  rightLabel: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
