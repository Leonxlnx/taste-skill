export interface Options {
  font: string
  paper: string
  colors: string[]
  track: string
  events: { name: string; distance: number }[]
  ceiling: number
  unit: string
  gap: number
  stroke: number
  marker: number
  runIn: number
  replay: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
