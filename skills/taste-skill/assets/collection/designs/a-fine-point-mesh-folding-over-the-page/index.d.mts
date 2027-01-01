export interface Options {
  paper: string
  colors: string[]
  rows: number
  columns: number
  pitch: number
  crest: number
  tilt: number
  angle: number
  radius: number
  fade: number
  clearX: number
  clearY: number
  clearWidth: number
  clearHeight: number
  seed: number
  scale: number
  speed: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
