export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  hub: { name: string; src: string }
  operations: { action: string; slot: string; apps: { name: string; src: string }[] }[]
  radius: number
  stroke: number
  spacing: number
  speed: number
  pulseSize: number
  dots: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
