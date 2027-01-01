export interface Options {
  font: string
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  ink: string
  over: string
  title: string
  weight: number
  spacing: number
  speed: number
  tilt: number
  hinge: number
  aspect: number
  scale: number
  focusX: number
  focusY: number
  split: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
