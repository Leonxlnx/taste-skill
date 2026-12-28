export interface Options {
  label: string
  entries: { title: string, caption: string, image: string }[]
  backdrop?: string
  previous?: string
  next?: string
  ink?: string
  paper?: string
  /** Scroll distance in component heights. */
  distance?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
