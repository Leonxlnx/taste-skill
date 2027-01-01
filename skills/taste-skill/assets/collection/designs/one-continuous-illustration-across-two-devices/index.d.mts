export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  image: string
  frames: { src: string; aspect: number; x: number; y: number; width: number; height: number; radius: number }[]
  details: { src: string }[]
  landscape: string
  edges: string
  overlap: number
  travel: number
  phoneHeight: number
  screenRadius: number
  horizon: number
  sun: number
  sunX: number
  waves: number
  mascot: number
  reflection: number
  tint: number
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
