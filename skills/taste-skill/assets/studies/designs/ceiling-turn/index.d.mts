export interface Options {
  duration?: number
  paper?: string
  ink?: string
  primary?: string
  secondary?: string
  sections: {
    label: string
    /** Hard line breaks are kept on the cover. */
    heading: string
    description?: string
    stills?: { image: string; title: string }[]
  }[]
}
export declare function mount(root: HTMLElement, options: Options): () => void
