export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  paper: string
  caseColor: string
  metal: string
  label: string
  colors: string[]
  grain: number
  seed: number
  bloom: number
  radius: number
  size: number
  margin: number
  spacing: number
  columns: number
  blades: number
  items: { name: string; shape: number; src: string; scale: number; light: number }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
