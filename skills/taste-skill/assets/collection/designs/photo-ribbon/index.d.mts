export interface Options {
  label: string
  /** Keep every frame in view or allow horizontal scrolling. */
  fit?: 'row' | 'scroll'
  images: {
    src: string
    alt: string
    /** Relative width of this photo. 1 uses the standard frame width. */
    ratio?: number
    /** Horizontal and vertical focal points in percent. */
    x?: number
    y?: number
  }[]
  /** Zero-based index of the initially featured photograph. */
  start?: number
  /** Initial horizontal centre of that frame in percent of the viewport. */
  align?: number
  /** Centre position when the strip is taller than it is wide. */
  portraitAlign?: number
  /** Gutter width in percent of the viewport. */
  gap?: number
  paper?: string
  /** Keyboard scroll duration in milliseconds. Use 0 for instant movement. */
  duration?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void;
