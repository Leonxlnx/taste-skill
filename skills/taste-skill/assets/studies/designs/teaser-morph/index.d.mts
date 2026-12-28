export interface Options {
  heading: string
  entries: { title: string, artist: string, date: string, image: string, description: string }[]
  next?: string
  ink?: string
  paper?: string
  tint?: string
  /** Time for the small preview to reach the next cover position. */
  duration?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
