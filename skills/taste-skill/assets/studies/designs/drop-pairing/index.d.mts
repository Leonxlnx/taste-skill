export interface Options {
  title: string
  note: string
  /** Labels for the left and right destination buttons. */
  first: string
  second: string
  prints: { name: string; author: string; src: string }[]
  duration: number
  paper: string
  ink: string
  accent: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
