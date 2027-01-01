export interface Options {
  font: string
  captionFont: string
  paper: string
  colors: string[]
  ink: string
  signal: string
  start: number
  firstHour: number
  intervalMinutes: number
  unit: string
  window: number
  weight: number
  indicator: number
  play: boolean
  rate: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
