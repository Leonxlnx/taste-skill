export interface Options {
  font: string
  label: string
  paper: string
  colors: string[]
  ink: string
  selected: string
  leaves: string
  seaFoam: string
  cream: string
  first: number
  scale: number
  aspect: number
  centerX: number
  centerY: number
  outline: number
  irregularity: number
  labelSize: number
  landmarkScale: number
  sky: boolean
  speed: number
  seed: number
  coastJSON: string
  towns: { name: string; x: number; y: number }[]
  marks: { name: string; kind: string; x: number; y: number; size: number; src: string }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
