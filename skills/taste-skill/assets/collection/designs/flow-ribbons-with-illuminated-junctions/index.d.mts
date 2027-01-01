export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  nodes: string[]
  stages: { size: number }[]
  links: { from: number; to: number; amount: number }[]
  unit: string
  active: number
  gap: number
  bend: number
  nodeWidth: number
  texture: number
  guide: boolean
  speed: number
  seed: number
  grain: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
