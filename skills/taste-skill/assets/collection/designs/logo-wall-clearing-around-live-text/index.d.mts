export interface Options {
  paper: string
  ink: string
  caption: string
  font: string
  fontSize: number
  weight: number
  tracking: number
  x: number
  y: number
  wrap: number
  columns: number
  rows: number
  stamp: number
  clearance: number
  fade: number
  opacity: number
  tint: string
  monochrome: boolean
  names: boolean
  marks: { name: string; src: string }[]
  seed: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
