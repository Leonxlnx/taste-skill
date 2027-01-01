export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  crossings: { x: number; y: number }[]
  routes: { from: number; to: number; weight: number; phase: number }[]
  mode: string
  labels: { name: string; x: number; y: number }[]
  showLabels: boolean
  radius: number
  spread: number
  maxLoad: number
  roads: string
  water: string
  baseWidth: number
  geoJSON: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
