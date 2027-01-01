export interface Options {
  font: string
  paper: string
  ink: string
  card: string
  colors: string[]
  root: string
  source: string
  groups: { label: string; items: { name: string; src: string }[] }[]
  radius: number
  edge: number
  active: number
  depth: number
  showEmpty: boolean
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
