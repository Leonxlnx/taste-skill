export interface Options {
  font: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  paper: string
  ink: string
  colors: string[]
  items: { name: string; src: string }[]
  height: number
  width: number
  arc: number
  lift: number
  inset: number
  radius: number
  gloss: number
  icons: number
  labelSize: number
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
