export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  sets: string[]
  shared: string
  stages: { name: string; members: string }[]
  angle: number
  loopAngle: number
  focus: number
  alpha: number
  offset: number
  extent: number
  weight: number
  orbit: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
