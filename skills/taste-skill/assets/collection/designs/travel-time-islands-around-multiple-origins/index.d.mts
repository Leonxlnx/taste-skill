export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  locations: { name: string; x: number; y: number }[]
  duration: number
  metersPerMinute: number
  mode: string
  focus: number
  reach: number
  blur: number
  streets: string
  water: string
  streetWeight: number
  polygons: string
  note: string
  geoJSON: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
