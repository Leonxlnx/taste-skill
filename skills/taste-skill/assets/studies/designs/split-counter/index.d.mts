export interface Options {
  /** Five fragments across the three lines. */
  words: string[]
  hours: number
  minutes: number
  hoursLabel: string
  minutesLabel: string
  image: string
  alt: string
  ink: string
  paper: string
  /** Duration of one click-through replay in milliseconds. */
  duration: number
  /** Scroll travel as a percentage of the container height. */
  distance: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
