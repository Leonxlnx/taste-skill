export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  items: { name: string; src: string; backImage: string; caption: string }[]
  columns: number
  phoneColumns: number
  tilt: number
  margin: number
  gutter: number
  zoom: number
  duration: number
  seed: number
  grain: number
  fontWeight: number
  cardLabel: string
  frontZoom: number
  showCodes: boolean
  orbit: boolean
  rotation: number
  orbitScale: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
