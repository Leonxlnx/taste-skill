export interface Options {
  items: { name: string; src: string; alt: string; label: string; focalX: number; focalY: number; zoom: number; threshold: number; traceMode: string; trace: string; maskImage: string }[]
  label: string
  font: string
  captionFont: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  traceDuration: number
  paper: string
  ink: string
  accent: string
  view: number
  stroke: number
  gutter: number
  preview: number
  safeArea: number
  mono: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
