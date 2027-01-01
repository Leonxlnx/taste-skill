export interface Options {
  font: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  text: string
  paper: string
  ink: string
  colors: string[]
  weight: number
  tracking: number
  margin: number
  capHeight: number
  progress: number
  depth: number
  copies: number
  stroke: number
  convergence: number
  falloff: number
  crop: number
  vanish: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
