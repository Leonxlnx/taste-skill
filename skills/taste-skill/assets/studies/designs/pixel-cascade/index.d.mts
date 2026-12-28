export interface Options {
  heading: string
  intro?: string
  backLabel?: string
  entries: { title: string, image: string, caption: string }[]
  paper?: string
  ink?: string
  trace?: string
  /** Length of both pixel waves in milliseconds. */
  duration?: number
  /** Approximate cell width in CSS pixels. */
  cellSize?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
