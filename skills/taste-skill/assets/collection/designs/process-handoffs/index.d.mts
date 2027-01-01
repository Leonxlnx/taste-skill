export interface Options {
  items: { name: string; period: string; description: string; outcome: string; image: string; trace: string; peak: number }[]
  label: string
  input: string
  inputImage: string
  from: string
  to: string
  previous: string
  next: string
  empty: string
  first: number
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  duration: number
  follow: boolean
  steps: boolean
  stroke: number
  gap: number
  folds: number
  amplitude: number
  weight: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
