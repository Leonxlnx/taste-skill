export interface Options {
  heading: string
  text: string
  entries: { image: string, title: string }[]
  paper?: string
  ink?: string
  /** Scroll distance from the cluster to the last row, in component heights. */
  distance?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
