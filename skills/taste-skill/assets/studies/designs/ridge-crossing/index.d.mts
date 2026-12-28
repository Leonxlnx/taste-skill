export interface Options {
  heading: string
  indexLabel: string
  views: { title: string, country: string, subject: string, image: string }[]
  ink?: string
  paper?: string
  ridge?: string
  light?: string
  /** Length of the skyline crossing in milliseconds. */
  duration?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
