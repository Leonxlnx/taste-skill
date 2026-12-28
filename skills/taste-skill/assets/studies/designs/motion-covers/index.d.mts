export interface Options {
  /** Three or more covers give a visible neighbor on each side. */
  covers: { image: string; label: string; stock: string }[]
  paper: string
  ink: string
  /** Length of a complete crop sequence in milliseconds. */
  loop: number
  /** Time to pass a print behind its neighbor in milliseconds. */
  duration: number
}
export declare function mount(root: HTMLElement, options: Options): () => void;
