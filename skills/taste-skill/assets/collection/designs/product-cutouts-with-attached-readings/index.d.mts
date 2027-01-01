export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  title: string
  period: string
  prefix: string
  suffix: string
  cardWidth: number
  radius: number
  elevation: number
  items: { src: string; profile: string; name: string; status: string; track: string; x: number; y: number; zoom: number; tilt: number; anchorX: number; anchorY: number }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
