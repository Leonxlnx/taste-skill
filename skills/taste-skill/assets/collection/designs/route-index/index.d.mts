export interface Options {
  items: { name: string; src: string; detail: string; line: string }[]
  routes: { name: string; color: string }[]
  label: string
  indexLabel: string
  closeLabel: string
  selected: number
  paper: string
  ink: string
  font: string
  captionFont: string
  diameter: number
  station: number
  scale: number
  tilt: number
  shadow: number
  rounding: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
