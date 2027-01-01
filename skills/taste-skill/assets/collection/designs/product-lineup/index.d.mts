export interface Options {
  items: { name: string; src: string; alt: string; detail: string; crop: string; x: number; y: number; diameter: number; backImage: string; backAlt: string }[]
  label: string
  font: string
  captionFont: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  paper: string
  ink: string
  angle: number
  turn: number
  depth: number
  size: number
  perspective: number
  gap: number
  edge: number
  shade: number
  shadow: number
  radius: number
  previews: number
  compareLabel: string
  exitLabel: string
  otherLabel: string
  frontLabel: string
  backLabel: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
