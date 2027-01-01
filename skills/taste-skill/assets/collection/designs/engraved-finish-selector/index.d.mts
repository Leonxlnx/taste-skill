export interface Options {
  label: string
  first: number
  items: { name: string; code: string; color: string; angle: number; height: number; reach: number; radius: number; rake: number; taper: number; seams: number; mark: boolean; markImage: string }[]
  markImage: string
  maskMode: string
  markScale: number
  markOpacity: number
  showNames: boolean
  font: string
  captionFont: string
  paper: string
  ink: string
  angle: number
  span: number
  scale: number
  rounding: number
  depth: number
  reflection: number
  engrave: number
  spacing: number
  stroke: number
  grain: number
  seed: number
  lift: number
  duration: number
  pointerX: number
  pointerY: number
  follow: boolean
  returnHome: boolean
  lag: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
