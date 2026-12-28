export interface Options {
  title: string
  intro: string
  heading: string
  note: string
  image: string
  alt: string
  columns: number
  rows: number
  /** Finished side of a square in centimeters. */
  edge: number
  /** Extra cloth on each side in centimeters. */
  seam: number
  pixelsPerStep: number
  paper: string
  ink: string
  accent: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
