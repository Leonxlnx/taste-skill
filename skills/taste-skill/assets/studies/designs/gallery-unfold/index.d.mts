export interface Options {
  /** Text on either side of the opening photograph. */
  title: string[]
  summary?: string
  open?: string
  back?: string
  ink?: string
  paper?: string
  duration?: number
  /** Zero-based index of the first frame. */
  featured?: number
  photos: { image: string; title: string }[]
}
export declare function mount(root: HTMLElement, options: Options): () => void
