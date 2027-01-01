export interface Options {
  label: string
  hubName: string
  paper: string
  colors: string[]
  hubImage: string
  hubScale: number
  blades: number
  spread: number
  speed: number
  gap: number
  radius: number
  inset: number
  selected: number
  leftMask: string[]
  rightMask: string[]
  partners: { name: string; src: string; surface: string; size: number }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
