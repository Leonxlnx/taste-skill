export interface Options {
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  items: { name: string; src: string }[]
  paper: string
  colors: string[]
  aspect: number
  strip: number
  pinch: number
  radius: number
  stretch: number
  gap: number
  speed: number
  focus: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
