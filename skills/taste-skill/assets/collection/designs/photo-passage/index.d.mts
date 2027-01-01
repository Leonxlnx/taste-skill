export interface Options {
  items: { name: string; src: string; alt: string; anchorX: number; anchorY: number; opening: number; height: number; shape: string; outline: string; cutout: boolean; zoom: number }[]
  initial: number
  duration: number
  shadow: number
  minOpening: number
  paper: string
  font: string
  label: string
  controls: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
