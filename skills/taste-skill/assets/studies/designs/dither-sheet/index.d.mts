export interface Options {
  title: string
  src: string
  alt: string
  /** Ordered palette of two to eight six-digit hex colours. */
  colors: string[]
  /** Number of active colours from the start of the palette. */
  amount: number
  pixelSize: number
  compare: string
  save: string
  duration: number
  paper: string
  ink: string
  stock: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
