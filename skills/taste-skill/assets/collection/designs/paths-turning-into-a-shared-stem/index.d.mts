export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  lines: number
  gap: number
  fork: number
  curvature: number
  weight: number
  bead: number
  tail: number
  speed: number
  reverse: boolean
  glow: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
