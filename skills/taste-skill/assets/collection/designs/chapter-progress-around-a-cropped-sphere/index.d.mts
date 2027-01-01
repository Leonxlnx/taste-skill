export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  chapters: { label: string; title: string; weight: number }[]
  index: number
  tilt: number
  meridians: number
  parallels: number
  motion: number
  stroke: number
  orbit: number
  speed: number
  size: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
