export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  paper: string
  colors: string[]
  ink: string
  label: string
  mask: string[]
  layers: number
  angle: number
  elevation: number
  core: number
  open: number
  gap: number
  scatter: number
  speed: number
  scale: number
  bevel: number
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
