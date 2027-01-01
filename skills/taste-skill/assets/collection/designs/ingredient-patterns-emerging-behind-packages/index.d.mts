export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  image: string
  profile: string
  brand: string
  amount: string
  title: string
  items: { name: string; src: string; x: number; y: number; radius: number; color: string; jam: string; label: string; productImage: string }[]
  selected: number
  tilt: number
  spread: number
  tiles: number
  gap: number
  lag: number
  seed: number
  grain: number
  size: number
  shine: number
  weight: number
  followHover: boolean
  floating: boolean
  fill: number
  controls: boolean
  equalSlots: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
