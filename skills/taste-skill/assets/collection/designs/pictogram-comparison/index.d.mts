export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  image: string
  imageStyle: string
  openLabel: string
  shutLabel: string
  opened: number
  closed: number
  period: string
  comparisons: { name: string; opened: number; closed: number }[]
  unit: string
  symbolLabel: string
  empty: string
  periodLabel: string
  first: number
  symbolCount: number
  gap: number
  hatch: boolean
  precision: number
  entry: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
