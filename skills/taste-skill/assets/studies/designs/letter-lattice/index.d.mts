export interface Options {
  /** Up to twelve letters across the projected volume. */
  word: string
  caption: string
  paper: string
  /** Hex colors at the nearest and furthest planes. */
  front: string
  back: string
  depth: number
  rows: number
  /** Initial orientation, in degrees. */
  angle: number
  tilt: number
  duration: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
