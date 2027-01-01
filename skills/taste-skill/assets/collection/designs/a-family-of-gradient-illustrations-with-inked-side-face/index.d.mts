export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  paper: string
  sun: string
  ink: string
  light: string
  colors: string[]
  label: string
  speed: number
  depth: number
  outline: number
  angle: number
  tilt: number
  gap: number
  fit: number
  items: { model: string; a: number; b: number; c: number; src: string }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
