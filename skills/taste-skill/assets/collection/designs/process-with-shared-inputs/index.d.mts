export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  stages: { name: string; src: string }[]
  input: { name: string; src: string }
  radius: number
  stroke: number
  arrowSize: number
  reverse: boolean
  rounded: number
  speed: number
  layout: string
  roles: string
  weight: number
  progress: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
