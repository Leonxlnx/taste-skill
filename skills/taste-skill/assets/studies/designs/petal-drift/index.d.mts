export interface Options {
  /** A high-contrast photograph with a centered subject. */
  image?: string
  title?: string
  subtitle?: string
  ink?: string
  shadow?: string
  edge?: string
  mid?: string
  light?: string
  /** Strength of the moving veil, from 0.2 to 1.6. */
  pull?: number
  /** Ambient shimmer speed. */
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
