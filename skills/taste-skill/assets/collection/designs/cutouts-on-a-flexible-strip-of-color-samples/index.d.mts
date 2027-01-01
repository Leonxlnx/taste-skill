export interface Options {
  font: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  paper: string
  ink: string
  colors: string[]
  items: { name: string; src: string; profile: string; tilt: number; overhang: number }[]
  size: number
  height: number
  bend: number
  spring: number
  gutter: number
  shadow: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
