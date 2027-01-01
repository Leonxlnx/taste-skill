export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  routes: { name: string; duration: number; span: number }[]
  unit: string
  timeLabel: string
  result: string
  note: string
  maximum: number
  start: number
  runtime: number
  autoplay: boolean
  trail: number
  rings: number
  curvature: number
  pulse: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
