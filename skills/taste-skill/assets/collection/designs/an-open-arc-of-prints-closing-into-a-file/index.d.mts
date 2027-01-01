export interface Options {
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  opened: boolean
  items: { name: string; src: string }[]
  paper: string
  ink: string
  colors: string[]
  size: number
  aspect: number
  arc: number
  depth: number
  lean: number
  spacing: number
  opening: number
  radius: number
  shine: number
  wash: number
  shadow: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
