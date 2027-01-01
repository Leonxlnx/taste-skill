export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  title: string
  index: string
  duration: number
  recording: string
  peaks: string
  playhead: number
  turns: number
  spokes: number
  rotateByFill: boolean
  progressTicks: number
  amplitude: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
