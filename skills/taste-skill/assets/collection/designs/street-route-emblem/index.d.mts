export interface Options {
  font: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  geoJSON: string
  centerX: number
  centerY: number
  zoom: number
  footprint: number
  angle: number
  weight: number
  roadWidth: number
  fidelity: number
  simplify: number
  close: boolean
  streetLabels: boolean
  labelScale: number
  showParks: boolean
  outline: { x: number; y: number }[]
  names: { name: string; x: number; y: number; angle: number; area: boolean }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
