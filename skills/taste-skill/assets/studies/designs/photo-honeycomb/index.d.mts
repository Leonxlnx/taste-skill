export interface Options {
  title: string
  /** One to twelve photos in the radial picker. */
  prints: { name: string; image: string }[]
  /** Flat-top axial coordinates with zero-based photo indices. */
  layout: { q: number; r: number; print: number }[]
  /** Side length of a print in centimeters. */
  side: number
  /** A room with an open wall above the furniture. */
  room: string
  duration: number
  paper: string
  ink: string
  accent: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
