export interface Options {
  paper: string
  colors: string[]
  arches: number
  drift: number
  aspect: number
  centerX: number
  centerY: number
  thickness: number
  power: number
  scatter: number
  phase: number
  angle: number
  seed: number
  grain: number
  scale: number
  speed: number
  strength: number
}
export interface Options { threaded?: boolean }

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
