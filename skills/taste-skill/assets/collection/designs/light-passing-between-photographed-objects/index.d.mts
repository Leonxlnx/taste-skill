export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  seed: number
  grain: number
  scale: number
  strength: number
  speed: number
  label: string
  paper: string
  colors: string[]
  items: { name: string; src: string }[]
  tempo: number
  falloff: number
  temperature: number
  brightness: number
  cropY: number
  followCrop: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
