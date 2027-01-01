export interface Options {
  font: string
  captionFont: string
  label: string
  paper: string
  colors: string[]
  levels: { caption: string; title: string; side: string; scene: string; radius: number; tint: number; src: string; imageSize: number }[]
  angle: number
  elevation: number
  spacing: number
  thickness: number
  glass: number
  scale: number
  lift: number
  stroke: number
  illumination: number
  speed: number
  grain: number
  seed: number
  selected: number
  typeSize: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
