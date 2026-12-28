export interface Options {
  heading: string
  index?: string
  about?: string
  lead: string
  statement: string
  detail: string
  caption?: string
  paper?: string
  ink?: string
  duration?: number
  photos: { image: string; alt?: string }[]
}
export declare function mount(root: HTMLElement, options: Options): () => void
