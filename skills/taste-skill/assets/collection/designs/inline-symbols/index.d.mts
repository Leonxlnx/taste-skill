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
  stagger: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
