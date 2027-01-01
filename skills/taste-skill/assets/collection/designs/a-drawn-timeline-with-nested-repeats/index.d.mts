export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  unit: string
  steps: number
  division: number
  playhead: number
  runtime: number
  autoplay: boolean
  weight: number
  tracks: { name: string; mode: string; period: number; offset: number; size: number; values: string }[]
  layout: string
  notes: string
  eventLabel: string
  lowNote: number
  highNote: number
  split: number
  keyboard: number
  lookAhead: number
  depth: number
  shade: number
  roundness: number
  guides: number
  bloom: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
