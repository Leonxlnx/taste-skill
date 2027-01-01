export interface Options {
  font: string
  paper: string
  colors: string[]
  ink: string
  fields: { name: string; value: number; src: string }[]
  perToken: number
  columns: number
  gravity: number
  bounce: number
  tilt: number
  seed: number
  scale: number
  recolor: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
