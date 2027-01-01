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
  figureImage: string
  headphones: boolean
  floorCables: boolean
  mirror: boolean
  stroke: number
  armWidth: number
  bend: number
  wash: number
  grain: number
  seed: number
  motion: number
  items: { device: string; x: number; y: number; size: number; portX: number; portY: number; bendX: number; bendY: number; src: string }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
