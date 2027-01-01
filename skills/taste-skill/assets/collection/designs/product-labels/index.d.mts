export interface Options {
  items: { name: string; value: string; src: string; alt: string; detail: string; credit: string; link: string; size: number; anchor: number; shift: number }[]
  label: string
  linkLabel: string
  paper: string
  ink: string
  tint: string
  shade: string
  opacity: number
  blur: number
  font: string
  captionFont: string
  weight: number
  depth: number
  spacing: number
  size: number
  shadow: number
  angle: number
  corner: number
  columns: number
  first: number
  duration: number
  follow: boolean
  lag: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
