export interface Options {
  heading: string
  cover: string
  ink?: string
  paper?: string
  accent?: string
  distance?: number
  duration?: number
  /** One short note and up to three photographs per row. */
  rooms: { title: string; copy: string; pictures: string[] }[]
  finish: { title: string; image: string }
}
export declare function mount(root: HTMLElement, options: Options): () => void
