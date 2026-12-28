export interface Options {
  heading: string
  paper?: string
  ink?: string
  distance?: number
  /** Approximate sample count, clamped to 4,000–60,000. */
  density?: number
  scenes: { title: string; detail: string; image: string }[]
}
export declare function mount(root: HTMLElement, options: Options): () => void
