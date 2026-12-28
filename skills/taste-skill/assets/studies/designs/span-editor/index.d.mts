export interface Options {
  title: string
  columns: number
  rows: number
  columnGap: number
  rowGap: number
  inspect: string
  clear: string
  /** Each initial placement uses a zero-based column, row, width and height in cells. */
  placements: number[][]
  photos: { src: string; alt: string }[]
  duration: number
  paper: string
  ink: string
  accent: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
