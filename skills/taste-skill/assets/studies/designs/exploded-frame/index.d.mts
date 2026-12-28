export interface Options {
  src: string
  alt: string
  description: string
  /** Labels from the backing board through to the frame. */
  layers: string[]
  inspect: string
  restore: string
  duration: number
  paper: string
  ink: string
  frame: string
  mat: string
  accent: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
