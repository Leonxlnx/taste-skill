export interface Options {
  image: string
  mode: string
  text: string
  font: string
  weight: number
  tracking: number
  inks: { name: string; color: string; x: number; y: number; angle: number; density: number; src: string }[]
  spread: number
  scale: number
  centerX: number
  centerY: number
  rotation: number
  threshold: number
  contrast: number
  trim: boolean
  paper: string
  paperImage: string
  paperOpacity: number
  grain: number
  seed: number
  grid: string
  gridOpacity: number
  pitch: number
  stroke: number
  interactive: boolean
  duration: number
  label: string
  errorLabel: string
  adaptive: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
