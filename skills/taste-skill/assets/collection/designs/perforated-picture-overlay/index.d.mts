export interface Options {
  image: string
  zoom: number
  focusX: number
  focusY: number
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  backImage: string
  paper: string
  colors: string[]
  columns: number
  margin: number
  diameter: number
  threshold: number
  drift: number
  bleed: number
  wash: number
  rail: boolean
  speed: number
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
