export interface Options {
  font: string
  label: string
  paper: string
  colors: string[]
  outline: string
  typeColor: string
  roadColor: string
  painting: string
  mask: string
  aspect: number
  scale: number
  centerX: number
  centerY: number
  irregularity: number
  edge: number
  wash: number
  branches: number
  grain: number
  seed: number
  legend: string
  keySize: number
  markerSize: number
  first: number
  drawRoad: boolean
  roadWidth: number
  route: { x: number; y: number }[]
  categories: { key: string; name: string; color: string; src: string }[]
  stops: { name: string; distance: number; key: string }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
