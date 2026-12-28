export interface Options {
  /** A short word to fit to the entrance plane. */
  heading: string
  lead: string
  note?: string
  marker: string
  photo: string
  /** Alternate composition for tall viewports. */
  portrait?: string
  caption: string
  ink?: string
  paper?: string
  horizon?: string
  /** Scroll distance in component heights. */
  distance?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
