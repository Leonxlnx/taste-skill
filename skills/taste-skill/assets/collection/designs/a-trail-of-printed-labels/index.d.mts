export interface Options {
  font: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  ink: string
  items: { name: string; src: string; size: number }[]
  title: string
  weight: number
  spacing: number
  size: number
  scatter: number
  slant: number
  spread: number
  life: number
  capacity: number
  seed: number
  grain: number
  speed: number
  guide: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
