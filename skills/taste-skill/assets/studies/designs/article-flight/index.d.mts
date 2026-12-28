export interface Article {
  title: string
  topic: string
  plate: string
  image: string
  lead: string
  text: string
}
export interface Options {
  heading: string
  description?: string
  topicLabel?: string
  all?: string
  back?: string
  entries: Article[]
  ink?: string
  paper?: string
  accent?: string
  /** Length of the shared cover's flight in milliseconds. */
  duration?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
