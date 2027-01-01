export interface Options {
  font: string
  captionFont: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  items: { name: string; font: string; covers: { name: string; src: string }[] }[]
  paper: string
  ink: string
  colors: string[]
  weight: number
  size: number
  cover: number
  rotation: number
  spread: number
  hover: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
