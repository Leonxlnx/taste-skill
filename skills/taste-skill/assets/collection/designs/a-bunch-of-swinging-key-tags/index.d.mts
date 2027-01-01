export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  label: string
  image: string
  items: { name: string; note: string; color: string; ink: string; src: string; length: number; breadth: number; face: string; hole: number }[]
  spread: number
  scale: number
  ringSize: number
  kick: number
  friction: number
  gravity: number
  running: boolean
  weight: number
  seed: number
  grain: number
  interactive: boolean
  transparent: boolean
  inscribed: boolean
  hookY: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
