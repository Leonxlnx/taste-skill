export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  rays: number
  length: number
  angle: number
  core: number
  halo: number
  energy: number
  stretch: number
  width: number
  twinkle: number
  bend: number
  seed: number
  grain: number
  speed: number
  pigment: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
