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
  colors: string[]
  focusX: number
  focusY: number
  scale: number
  shade: number
  glare: number
  emitters: { x: number; y: number; direction: number; pitch: number; color: number }[]
  count: number
  reach: number
  width: number
  spread: number
  weight: number
  aim: number
  seed: number
  grain: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
