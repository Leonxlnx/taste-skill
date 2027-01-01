export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  duration: number
  units: string
  label: string
  position: number
  maxGap: number
  autoMatch: boolean
  weight: number
  streetWeight: number
  fixes: { x: number; y: number; time: number }[]
  matched: string
  dash: number
  geoJSON: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
