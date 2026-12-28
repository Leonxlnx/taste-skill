export interface Options {
  heading: string
  night?: string
  lines?: string
  day?: string
  previous?: string
  next?: string
  duration?: number
  ink?: string
  paper?: string
  light?: string
  /** Separate a saturated object from a neutral studio backdrop. */
  isolate?: boolean
  objects: { title: string; detail: string; image: string; date?: string }[]
}
export declare function mount(root: HTMLElement, options: Options): () => void
