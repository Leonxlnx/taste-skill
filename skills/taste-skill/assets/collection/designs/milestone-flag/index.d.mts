export interface Options {
  levels: { name: string; value: number; recorded: boolean }[]
  metric: string
  prefix: string
  unit: string
  precision: number
  locale: string
  flag: number
  measure: string
  banner: string
  image: string
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  flagWidth: number
  inkWidth: number
  loop: number
  speed: number
  since: string
  changePrecision: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
