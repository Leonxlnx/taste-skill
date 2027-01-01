export interface Options {
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  paper: string
  ink: string
  colors: string[]
  label: string
  size: number
  angle: number
  offset: number
  level: number
  gain: number
  strands: number
  frequency: number
  decay: number
  signal: number
  speed: number
  stroke: number
  indicator: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
