export interface Options {
  paper: string
  colors: string[]
  pitch: number
  rowsPerStep: number
  length: number
  weight: number
  angle: number
  bend: number
  spread: number
  phase: number
  clearWidth: number
  clearHeight: number
  centerX: number
  centerY: number
  follow: boolean
  roundCaps: boolean
  scale: number
  strength: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
