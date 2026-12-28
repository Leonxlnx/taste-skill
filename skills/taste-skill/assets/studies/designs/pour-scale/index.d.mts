export interface Options {
  title: string
  byline: string
  note: string
  src: string
  /** Outline of the fillable space as x and y percentages of a 4:3 image. */
  contour: number[][]
  /** Upper and lower fill limits, as percentages from the top of the image. */
  top: number
  bottom: number
  initial: number
  measure: string
  levels: string[]
  action: string
  close: string
  duration: number
  paper: string
  ink: string
  ground: string
  liquid: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
