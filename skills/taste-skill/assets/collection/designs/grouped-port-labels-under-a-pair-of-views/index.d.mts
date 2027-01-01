export interface Options {
  font: string
  paper: string
  ink: string
  colors: string[]
  weight: number
  edge: number
  grain: number
  seed: number
  focus: number
  views: { name: string; width: number; src: string; ports: { x: number; group: string; shape: string }[] }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
