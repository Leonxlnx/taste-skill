export interface Options {
  title: string
  /** Numbers from 1 to 9999 reproduce a stable composition. */
  seed: number
  /** Four six-digit hexadecimal colours, in interpolation order. */
  colors: string[]
  shuffle: string
  save: string
  duration: number
  paper: string
  ink: string
  accent: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
