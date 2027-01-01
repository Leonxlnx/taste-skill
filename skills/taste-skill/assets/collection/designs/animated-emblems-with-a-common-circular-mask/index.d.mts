export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  transparent: boolean
  symbol: string
  items: { name: string; form: string; cuts: number; rotation: number; phase: number; channel: number; path: string }[]
  cells: { x: number; y: number; link: number }[]
  columns: number
  phoneColumns: number
  diameter: number
  gap: number
  rim: number
  bridge: number
  cellRadius: number
  fanCore: number
  period: number
  phase: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
