export interface Options {
  image: string
  description: string
  day?: string
  night?: string
  lens?: string
  ink?: string
  paper?: string
  light?: string
  /** Enlargement inside the moving inspection lens, from 1 to 5. */
  magnification?: number
  /** Lens diameter as a percentage of the shorter edge. */
  diameter?: number
  duration?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
