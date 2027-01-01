export interface Options {
  items: { name: string; src: string; form: number; insertScale: number; tilt: number }[]
  paper: string
  ink: string
  columns: number
  phoneColumns: number
  scale: number
  angle: number
  shadow: number
  travel: number
  first: number
  speed: number
  vessels: { name: string; backImage: string; frontImage: string }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
