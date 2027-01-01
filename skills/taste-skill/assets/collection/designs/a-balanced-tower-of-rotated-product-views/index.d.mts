export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  paper: string
  floor: string
  light: string
  shade: string
  label: string
  spread: number
  shadow: number
  fit: number
  correction: number
  seat: number
  grain: number
  seed: number
  items: { name: string; src: string; angle: number; offset: number; width: number }[]
  cutout: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
