export interface Options {
  font: string
  captionFont: string
  paper: string
  colors: string[]
  landmarks: { name: string; x: number; y: number; height: number; shape: string; src: string }[]
  first: number
  bearing: number
  zoom: number
  relief: number
  depth: number
  drift: number
  labelSize: number
  seed: number
  grain: number
  geoJSON: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
