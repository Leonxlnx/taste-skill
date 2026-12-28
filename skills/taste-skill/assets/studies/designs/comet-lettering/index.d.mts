export interface Options {
  /** One to four lines of display text. */
  lines?: string[]
  /** Oversized word behind the main heading. */
  echo?: string
  caption?: string
  paper?: string
  ink?: string
  head?: string
  middle?: string
  tail?: string
  /** Number of points in the fading trail. */
  length?: number
  /** Tip radius as a fraction of the short side. */
  radius?: number
  /** Idle movement and response multiplier. */
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
