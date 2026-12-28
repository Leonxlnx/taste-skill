export interface Options {
  title: string
  src: string
  alt: string
  /** Positions in percent along the top, right, bottom and left edges. */
  positions: number[]
  custom: boolean
  width: number
  height: number
  copy: string
  duration: number
  paper: string
  ink: string
  accent: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
