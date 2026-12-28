export interface Options {
  title: string
  maker: string
  /** The top square of this photograph frames the object. */
  image: string
  alt: string
  /** x and y position each detail as percentages of the square. Zoom controls the thumbnail. */
  parts: { name: string; description: string; x: number; y: number; zoom: number; magnification: number }[]
  initial: number
  paper: string
  ink: string
  accent: string
  duration: number
}
export declare function mount(root: HTMLElement, options: Options): () => void;
