export interface Options {
  inputs: { name: string; src: string; x: number; y: number }[]
  items: { name: string; ink: string; stock: string; contrast: number; exposure: number }[]
  input: number
  selected: number
  aspect: number
  sourceLabel: string
  label: string
  errorLabel: string
  paper: string
  colors: string[]
  font: string
  speed: number
  tilt: number
  depth: number
  grain: number
  seed: number
  resultLabel: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
