export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  pitch: number
  base: number
  roughness: number
  density: number
  height: number
  span: number
  accent: number
  seed: number
  speed: number
  reverse: boolean
  transparent: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
