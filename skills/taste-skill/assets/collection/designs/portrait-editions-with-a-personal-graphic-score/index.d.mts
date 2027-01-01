export interface Options {
  font: string
  captionFont: string
  label: string
  paper: string
  stock: string
  ink: string
  byline: string
  display: string
  first: number
  number: number
  numbered: boolean
  scale: number
  aspect: number
  margin: number
  spacing: number
  baseline: number
  lineWeight: number
  density: number
  depth: number
  letterSize: number
  ease: number
  items: { src: string; profile: string; name: string; date: string; title: string; tint: string; pattern: string; samples: string; offset: number; foot: number; scale: number }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
