export interface Options {
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  ink: string
  sleeve: string
  maskImage: string
  corners: { x: number; y: number }[]
  zoom: number
  printScale: number
  tonal: boolean
  cutoff: number
  contrast: number
  feather: number
  density: number
  speed: number
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
