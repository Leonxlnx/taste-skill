export interface Options {
  font: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  paper: string
  colors: string[]
  label: string
  text: string
  speed: number
  weight: number
  scale: number
  gap: number
  swap: boolean
  spin: number
  marks: { slot: number; src: string; size: number; tint: string; colorize: boolean; repeat: number; angle: number }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
