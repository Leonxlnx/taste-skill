export interface Options {
  font: string
  items: { src: string; name: string; shape: string; size: number }[]
  paper: string
  ink: string
  title: string
  label: string
  weight: number
  spacing: number
  scale: number
  seed: number
  amount: number
  gravity: number
  friction: number
  bounce: number
  interval: number
  rate: number
  firstFrame: number
  outline: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
