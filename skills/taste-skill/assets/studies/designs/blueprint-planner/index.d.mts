export interface Options {
  title: string
  intro: string
  /** Initial count of openings in each direction, from 1 to 6. */
  bays: number
  rows: number
  /** Width and height of a clear opening in cm. */
  span: number
  rise: number
  /** Shelf depth and board thickness in cm. */
  depth: number
  thickness: number
  duration: number
  paper: string
  ink: string
  accent: string
  edge: string
  top: string
  face: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
