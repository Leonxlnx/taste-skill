export interface Options {
  mode: string
  text: string
  font: string
  weight: number
  tracking: number
  image: string
  label: string
  scale: number
  centerX: number
  burial: number
  lift: number
  raised: boolean
  paper: string
  solid: string
  powder: string
  amplitude: number
  grainSize: number
  spray: number
  seed: number
  interactive: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
