export interface Options {
  heading: string
  paper?: string
  ink?: string
  /** Scroll travel per pair in multiples of the component height. */
  distance?: number
  pairs: { title: string; note: string; left: string; right: string; tone?: string }[]
}
export declare function mount(root: HTMLElement, options: Options): () => void
