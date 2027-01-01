export interface BalanceItem {
  name: string
  value: number
  shortName?: string
  group?: string
  detail?: string
  color?: string
  picture?: boolean
  src?: string
  focusX?: number
  focusY?: number
  zoom?: number
  drop?: number
}

export interface Options {
  label: string
  unit: string
  locale: string
  decimals: number
  items: BalanceItem[]
  branching: 'Weight' | 'Count'
  face: 'Pictures' | 'Numbers'
  display: 'Amounts' | 'Shares'
  font: string
  captionFont: string
  paper: string
  ink: string
  hardware: string
  cord: string
  accent: string
  weight: number
  scale: number
  stroke: number
  depth: number
  tilt: number
  stiffness: number
  damping: number
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
