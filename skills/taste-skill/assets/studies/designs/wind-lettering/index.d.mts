export interface Options {
  title: string[]
  lines: string[]
  /** Compass bearing in degrees, measured clockwise from north. */
  direction: number
  /** Stroke length and displacement from 0 to 100. */
  strength: number
  /** Milliseconds per gust. */
  duration: number
  motion: boolean
  paper: string
  ink: string
  dial: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
