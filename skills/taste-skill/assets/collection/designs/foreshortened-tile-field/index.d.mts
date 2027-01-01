export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  items: { name: string; src: string; col: number; row: number; tile: number; inset: number }[]
  first: number
  angle: number
  tilt: number
  scale: number
  lift: number
  radius: number
  gap: number
  shadow: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
