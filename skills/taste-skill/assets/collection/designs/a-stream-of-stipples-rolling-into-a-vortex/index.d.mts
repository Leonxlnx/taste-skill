export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  centerX: number
  centerY: number
  inlet: number
  spread: number
  radius: number
  eye: number
  turns: number
  strands: number
  pitch: number
  shape: string
  weight: number
  contrast: number
  scatter: number
  roughness: number
  reverse: boolean
  speed: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
