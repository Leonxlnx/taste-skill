export interface Options {
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  opened: boolean
  paper: string
  colors: string[]
  items: { name: string; src: string }[]
  mainWidth: number
  mainHeight: number
  gutter: number
  parallax: number
  shadow: number
  speed: number
  filmstrip: boolean
  wholeFrame: boolean
  detail: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
