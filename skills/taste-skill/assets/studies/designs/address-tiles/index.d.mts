export interface Options {
  title: string
  note: string
  texture: string
  /** Maximum digits in the assembled row, from one to ten. */
  limit: number
  clear: string
  review: string
  back: string
  duration: number
  paper: string
  ink: string
  glaze: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
