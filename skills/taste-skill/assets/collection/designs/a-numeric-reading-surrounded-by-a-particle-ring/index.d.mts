export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  readings: { name: string; value: string; unit: string }[]
  particles: number
  spread: number
  weight: number
  radius: number
  undulation: number
  cycle: number
  seed: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
