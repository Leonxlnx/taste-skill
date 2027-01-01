export interface Options {
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  opened: boolean
  paper: string
  ink: string
  colors: string[]
  items: { name: string; src: string; x: number; y: number }[]
  diameter: number
  seam: number
  split: number
  gap: number
  cue: number
  openLabel: string
  overviewLabel: string
  missingLabel: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
