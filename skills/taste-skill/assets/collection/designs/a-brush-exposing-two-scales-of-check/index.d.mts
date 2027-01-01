export interface Options {
  font: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  ink: string
  colors: string[]
  title: string
  weight: number
  spacing: number
  brush: number
  detail: number
  repeat: number
  warp: number
  stroke: number
  size: number
  seed: number
  grain: number
  demo: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
