export interface Options {
  heading: string
  description: string
  /** Four vertical photographs correspond to the four faces of each block. */
  photos: { name: string; image: string }[]
  paper: string
  ink: string
  backdrop: string
  accent: string
  /** Time to settle on a face in milliseconds. */
  duration: number
}
export declare function mount(root: HTMLElement, options: Options): () => void;
