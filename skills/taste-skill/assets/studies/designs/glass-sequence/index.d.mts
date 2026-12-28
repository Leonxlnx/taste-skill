export interface Options {
  heading: string
  intro?: string
  cover: string
  alt?: string
  next?: string
  home?: string
  /** Scroll length in multiples of the component height. */
  distance?: number
  ink?: string
  paper?: string
  scenes: { image: string; title: string; caption: string; alt?: string }[]
}
export declare function mount(root: HTMLElement, options: Options): () => void
