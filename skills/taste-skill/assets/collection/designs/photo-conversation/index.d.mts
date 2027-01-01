export interface Options {
  messages: { author: string; time: string; side: string; body: string; src: string; alt: string; focusX: number; focusY: number }[]
  label: string
  previousLabel: string
  nextLabel: string
  replayLabel: string
  font: string
  captionFont: string
  typeSize: number
  weight: number
  paper: string
  ink: string
  leftPaper: string
  leftInk: string
  rightPaper: string
  rightInk: string
  photoBorder: string
  tilt: number
  depth: number
  shadow: number
  grain: number
  seed: number
  duration: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
