export interface Options {
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  frame: { src: string; aspect: number; x: number; y: number; width: number; height: number; radius: number }
  paper: string
  ink: string
  colors: string[]
  scale: number
  shade: number
  focusX: number
  focusY: number
  reflection: number
  placeX: number
  placeY: number
  speed: number
  seed: number
  grain: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
