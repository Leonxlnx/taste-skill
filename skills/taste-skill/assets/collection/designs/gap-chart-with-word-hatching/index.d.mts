export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  caption: string
  overflow: string
  loadLabel: string
  hatch: string
  hatchAngle: number
  pitch: number
  stroke: number
  sample: number
  unit: string
  data: { label: string; draw: number; capacity: number }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
