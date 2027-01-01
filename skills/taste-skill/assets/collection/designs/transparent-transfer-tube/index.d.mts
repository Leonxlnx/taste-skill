export interface Options {
  font: string
  captionFont: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  ink: string
  colors: string[]
  items: { name: string; src: string; code: string; customImage: string }[]
  speed: number
  height: number
  girth: number
  socket: number
  glass: number
  stretch: number
  scale: number
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
