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
  polish: number
  width: number
  squareness: number
  bead: number
  chromatic: number
  warp: number
  angle: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
