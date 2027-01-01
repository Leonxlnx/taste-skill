export interface Options {
  paper: string
  colors: string[]
  radius: number
  curl: number
  cooling: number
  rim: number
  viscosity: number
  dye: number
  drift: boolean
  follow: boolean
  quality: number
  seed: number
  grain: number
  speed: number
  scale: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
