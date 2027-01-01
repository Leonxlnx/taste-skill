export interface Options {
  /** Supplied content takes precedence over the image. Cleanup restores the original DOM position. */
  content?: HTMLElement
  /** Focal point coordinates are percentages from the left and top. */
  image?: { src: string; alt: string; x?: number; y?: number }
  edge?: 'top' | 'right' | 'bottom' | 'left'
  /** Percentage of the surface over which the alpha mask tapers. */
  depth?: number
  /** Use transparent to fade straight into an existing page or photograph. */
  paper?: string
  /** Initial mask transition in milliseconds. Use 0 for an immediate, static edge. */
  duration?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void;
