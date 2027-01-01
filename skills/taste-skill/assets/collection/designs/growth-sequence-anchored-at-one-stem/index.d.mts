export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  items: { name: string; src: string }[]
  speed: number
  dwell: number
  position: number
  root: number
  height: number
  cast: number
  light: number
  grain: number
  seed: number
  mode: string
  reverse: boolean
  cutout: boolean
  ahead: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
