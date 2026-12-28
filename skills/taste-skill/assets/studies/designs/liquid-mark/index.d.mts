export interface Options {
  heading: string
  next: string
  intro?: string
  ending?: string
  ink?: string
  paper?: string
  distance?: number
  /** One or two opening stills and a final scene. */
  photos: { image: string; alt?: string }[]
}
export declare function mount(root: HTMLElement, options: Options): () => void
