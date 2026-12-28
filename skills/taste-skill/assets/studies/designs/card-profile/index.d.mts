export interface Entry {
  title: string
  subject: string
  author: string
  heading: string
  body: string
  image: string
  /** Card tint and article masthead background. */
  paper?: string
}
export interface Options {
  heading: string
  entries: Entry[]
  closeLabel?: string
  ink?: string
  paper?: string
  /** Travel time from tile to portrait in milliseconds. */
  duration?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
