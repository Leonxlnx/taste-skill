export interface Options {
  title: string
  credit: string
  /** Short words sit to either side of the object. */
  left: string
  right: string
  image: string
  alt: string
  /** Chapters default to a crop of the main image. Position selects the vertical focal point in percent. */
  chapters: { heading: string; text: string; image?: string; alt: string; position: number; notes: { label: string; value: string }[] }[]
  endLeft: string
  endRight: string
  /** Fraction of image height reserved for drift, up to 0.13. */
  drift: number
  paper: string
  ink: string
  band: string
  bandInk: string
  rule: string
  ground: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
