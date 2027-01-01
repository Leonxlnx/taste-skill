export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  paper: string
  ink: string
  colors: string[]
  speed: number
  label: string
  stroke: number
  movement: number
  reveal: number
  space: number
  markImage: string
  scene: string
  items: { part: string; src: string }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
