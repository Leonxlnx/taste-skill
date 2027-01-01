export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  weight: number
  elbow: number
  showNames: boolean
  focus: number
  activeOnly: boolean
  configurations: { name: string; wires: string; devices: { shape: string; name: string; src: string; inY: number; outY: number }[] }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
