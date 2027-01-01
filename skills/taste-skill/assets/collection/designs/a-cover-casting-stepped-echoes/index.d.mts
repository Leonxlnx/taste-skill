export interface Options {
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  paper: string
  ink: string
  colors: string[]
  items: { name: string; src: string }[]
  copies: number
  size: number
  step: number
  shade: number
  shadow: number
  repeat: number
  lift: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
