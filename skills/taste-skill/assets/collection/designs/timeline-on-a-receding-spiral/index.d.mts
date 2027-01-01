export interface Options {
  font: string
  paper: string
  ink: string
  colors: string[]
  points: { year: string; name: string }[]
  turns: number
  tilt: number
  offset: number
  stroke: number
  active: number
  direction: string
  angle: number
  zoom: number
  weight: number
  pointLabel: string
  clickOnly: boolean
  showFoot: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
