export interface Options {
  items: { name: string; src: string; alt: string; x: number; y: number; featuredX: number; featuredY: number; previewZoom: number; featuredZoom: number; featureFit: string; tint: string; matte: string }[]
  label: string
  font: string
  captionFont: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  paper: string
  ink: string
  useFrame: boolean
  frame: { src: string; aspect: number; x: number; y: number; width: number; height: number; radius: number }
  height: number
  depth: number
  previewWidth: number
  spacing: number
  shadow: number
  glare: number
  radius: number
  levels: number
  wash: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
