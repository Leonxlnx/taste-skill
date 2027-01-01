export interface Options {
  font: string
  captionFont: string
  title: string
  paper: string
  ink: string
  colors: string[]
  weight: number
  body: number
  lag: number
  selected: number
  rows: { date: string; name: string; format: string; time: string }[]
  swing: number
  band: number
  spread: number
  hairline: number
  inset: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
