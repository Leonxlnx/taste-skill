export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  layers: ({ src: string; profile: string; name: string; weight: number; x: number; y: number; height: number; lift: number } | { name: string; src: string; profile: string; weight: number; x: number; y: number; height: number; lift: number })[]
  unit: string
  dotsPerUnit: number
  radius: number
  shadow: number
  saturation: number
  focus: number
  seed: number
  position: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
