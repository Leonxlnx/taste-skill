export interface Options {
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  items: { name: string; src: string; x: number; y: number; radius: number }[]
  profile: string
  size: number
  slices: number
  across: number
  fruitSize: number
  steps: number
  dwell: number
  syrup: number
  shine: number
  cast: number
  seed: number
  grain: number
  speed: number
  registered: boolean
  /** A stationary series, from empty to full. */
  sequence?: string[]
  fillStart: number
  fillEnd: number
  portrait: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
