export interface Options {
  font: string
  captionFont: string
  title: string
  image: string
  dialImage: string
  paper: string
  ink: string
  colors: string[]
  items: { name: string; angle: number; color: string; saturation: number; contrast: number; amount: number; src: string }[]
  selected: number
  lag: number
  weight: number
  diameter: number
  print: number
  ticks: number
  focusX: number
  focusY: number
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
