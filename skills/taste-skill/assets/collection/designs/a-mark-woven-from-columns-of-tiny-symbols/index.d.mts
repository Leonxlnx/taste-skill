export interface Options {
  font: string
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  text: string
  mode: string
  mask: string
  weight: number
  threshold: number
  label: string
  paper: string
  colors: string[]
  oneInk: boolean
  transparent: boolean
  alphabet: { name: string; path: string; turn: number }[]
  guides: { fromX: number; fromY: number; toX: number; toY: number; reach: number }[]
  orientation: string
  direction: string
  border: boolean
  frameWidth: number
  cornerRadius: number
  columns: number
  rows: number
  margin: number
  coverage: number
  size: number
  extent: number
  offsetX: number
  offsetY: number
  turn: number
  detailCutoff: number
  seed: number
  phase: number
  speed: number
  period: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
