export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  jobCount: number
  batchName: string
  idPrefix: string
  states: { name: string; jobs: string; marker: string }[]
  gap: number
  corners: number
  focus: number
  showNumbers: boolean
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
