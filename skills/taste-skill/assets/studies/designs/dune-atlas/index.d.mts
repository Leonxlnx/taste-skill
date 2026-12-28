export interface Options {
  title?: string
  prompt?: string
  /** Titles for the six route markers. */
  stops?: string[]
  paper?: string
  ink?: string
  route?: string
  marker?: string
  lowland?: string
  ridge?: string
  /** Map magnification after entry, from 1.4 to 4. */
  zoom?: number
  /** Travel distance in stage heights, from 2 to 8. */
  scrollLength?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
