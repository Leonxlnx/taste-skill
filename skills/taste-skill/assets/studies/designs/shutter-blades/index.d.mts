export interface Options {
  cover: string
  heading: string
  lead?: string
  action: string
  back?: string
  title: string
  leftImage: string
  leftCaption?: string
  rightImage: string
  rightCaption?: string
  /** Blade fill and hairline color. */
  blade?: string
  seam?: string
  ink?: string
  paper?: string
  /** Total closing and reopening time in milliseconds. */
  duration?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
