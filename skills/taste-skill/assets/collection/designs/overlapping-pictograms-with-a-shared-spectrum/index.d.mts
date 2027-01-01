export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  separator: string
  items: { src: string; width: number; lift: number; phase: number; opacity: number }[]
  split: number
  overlap: number
  slashWidth: number
  slashTilt: number
  breathing: number
  axis: number
  weight: number
  contrast: number
  speed: number
  scale: number
  blend: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
