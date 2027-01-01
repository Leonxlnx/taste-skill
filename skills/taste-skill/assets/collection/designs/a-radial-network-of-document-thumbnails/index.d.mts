export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  cover: { name: string; src: string }
  groups: { name: string; works: { name: string; src: string }[] }[]
  focus: number
  ratio: number
  hub: number
  second: number
  size: number
  fan: number
  alpha: number
  angle: number
  corner: number
  showName: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
