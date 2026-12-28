export interface Options {
  title: string
  /** One height per boundary, from 0 to 100. */
  heights: number[]
  /** 0 draws curves, 1 draws steps, 2 draws peaks. */
  shape: number
  inverse: boolean
  color: string
  opacity: number
  shuffle: string
  save: string
  duration: number
  paper: string
  panel: string
  stage: string
  ink: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
