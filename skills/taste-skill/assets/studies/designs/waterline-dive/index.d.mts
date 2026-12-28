export interface Options {
  heading: string
  paper?: string
  ink?: string
  accent?: string
  /** Scroll travel in multiples of the component height. */
  distance?: number
  /** Aerial view, level view, then the destination. */
  stops: { title: string; image: string; alt?: string }[]
}
export declare function mount(root: HTMLElement, options: Options): () => void
