export interface Options {
  label: string
  pointerX: number
  serialPrefix?: string
  stationary?: number
  fit: string
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  scale: number
  spacing: number
  clearance: number
  angle: number
  tilt: number
  amplitude: number
  falloff: number
  thickness: number
  lag: number
  grain: number
  seed: number
  items: { src: string; name: string; credit: string; alt: string; stamp?: string }[]
  unavailable: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
