export interface Options {
  font: string
  paper: string
  ink: string
  colors: string[]
  flare: string
  glow: string
  items: { name: string; value: number }[]
  active: number
  thickness: number
  separation: number
  halo: number
  radius: number
  start: number
  angle: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
