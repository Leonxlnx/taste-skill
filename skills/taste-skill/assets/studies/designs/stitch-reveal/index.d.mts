export interface Options {
  /** One local photograph per pattern. */
  images?: string[]
  /** Button names in image order. */
  titles?: string[]
  eyebrow?: string
  title?: string
  italic?: string
  description?: string
  /** Linen, text, emphasis and hoop colors. */
  colors?: string[]
  /** Stitches across the diameter. */
  columns?: number
  /** Reveal radius as a fraction of the hoop diameter. */
  radius?: number
  /** Seconds for the fabric to close behind the pointer. */
  fade?: number
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
