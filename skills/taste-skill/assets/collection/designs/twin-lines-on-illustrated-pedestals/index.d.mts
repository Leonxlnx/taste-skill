export interface Options {
  font: string
  paper: string
  ink: string
  colors: string[]
  spring: string
  summer: string
  unit: string
  ceiling: number
  pedestal: number
  artScale: number
  stride: number
  items: { name: string; src: string; a: number; b: number; image: string }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
