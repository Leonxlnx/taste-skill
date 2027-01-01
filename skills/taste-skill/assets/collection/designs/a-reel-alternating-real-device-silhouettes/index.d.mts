export interface Options {
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  paper: string
  colors: string[]
  items: { name: string; src: string; device: { src: string; aspect: number; x: number; y: number; width: number; height: number; radius: number }; rotation: number; focus: number }[]
  height: number
  spacing: number
  glare: number
  shadow: number
  muted: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
