export interface Options {
  font: string
  captionFont: string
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
  shear: number
  perspective: number
  orbit: number
  aspect: number
  expandedWidth: number
  contrast: number
  showType: boolean
  title: string
  subtitle: string
  keyline: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
