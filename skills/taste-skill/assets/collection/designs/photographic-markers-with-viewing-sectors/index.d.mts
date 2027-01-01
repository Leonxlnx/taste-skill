export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  sites: { name: string; x: number; y: number; heading: number; fov: number; src: string }[]
  first: number
  elevation: string
  seed: number
  frequency: number
  shading: number
  preview: number
  reach: number
  backgroundPhoto: string
  framing: string
  markerLabel: string
  detailOnly: boolean
  clickOnly: boolean
  weight: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
