export interface Options {
  image?: string
  title?: string
  /** Three light colors in warm, low-angle and diffuse order. */
  lamps?: string[]
  /** Accessible names for the three light positions. */
  labels?: string[]
  /** Zero-based initial light. */
  start?: number
  /** Height estimate from nearby brightness differences. */
  depth?: number
  /** Brightness outside the beam. */
  ambient?: number
  /** Beam radius relative to the shorter edge. */
  radius?: number
  /** Intensity of reflected highlights. */
  sparkle?: number
  background?: string
  ink?: string
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
