export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  label: string
  value: string
  unit: string
  size: number
  safety: number
  tilt: number
  pose: number
  speed: number
  grain: number
  seed: number
  polish: number
  radius: number
  band: number
  depth: number
  customImage: string
  holeX: number
  holeY: number
  holeWidth: number
  holeHeight: number
  weight: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
