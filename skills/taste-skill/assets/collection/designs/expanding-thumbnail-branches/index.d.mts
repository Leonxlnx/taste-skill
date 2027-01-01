export interface Options {
  font: string
  captionFont: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  items: { name: string; src: string; frames: { name: string; src: string }[] }[]
  paper: string
  ink: string
  colors: string[]
  span: number
  depth: number
  gutter: number
  leader: boolean
  pageNumbers: boolean
  showTitle: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
