export interface Options {
  title: string
  play: string
  /** Two control points ordered as x1, y1, x2, y2. The y coordinates can overshoot. */
  controls: number[]
  comparisons: { name: string; controls: number[] }[]
  duration: number
  paper: string
  ink: string
  flame: string
  mint: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
