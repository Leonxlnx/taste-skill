export interface Options {
  font: string
  paper: string
  colors: string[]
  track: string
  ink: string
  cohortA: string
  cohortB: string
  series: { name: string; src: string; a: number; b: number }[]
  columns: number
  thickness: number
  pitch: number
  photoSize: number
  pattern: string
  showCaptions: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
