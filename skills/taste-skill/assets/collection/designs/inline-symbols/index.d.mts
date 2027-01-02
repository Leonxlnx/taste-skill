export interface Options {
  label: string
  items: Array<{ name: string; src: string }>
  /** Maximum icon size, in pixels. */
  size: number
  gap: number
  /** Sampling detail. Set to 0 for source resolution. */
  pixels: number
  align: 'left' | 'center' | 'right'
  background: string
  lift: number
  /** Seconds between icons. The total delay is capped at .65 seconds. */
  stagger: number
  /** Entrance in milliseconds per icon. Use 0 for an immediate row. */
  duration?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
