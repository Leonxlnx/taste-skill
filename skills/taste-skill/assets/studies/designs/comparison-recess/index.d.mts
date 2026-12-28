export interface Options {
  heading: string
  image: string
  alt?: string
  intro?: string
  ink?: string
  paper?: string
  distance?: number
  /** One or two views. The center of each close-up is expressed in source coordinates. */
  details: { title: string; copy: string; x: number; y: number }[]
}
export declare function mount(root: HTMLElement, options: Options): () => void
