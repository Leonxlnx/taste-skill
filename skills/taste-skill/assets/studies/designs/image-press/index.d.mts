export interface Options {
  src: string
  alt: string
  original: string
  encoded: string
  /** Both encodings share the same longest-edge limit in pixels. */
  maxEdge: number
  /** Initial JPEG quality, 1 to 100. */
  quality: number
  /** Initial percentage occupied by the PNG proof. */
  split: number
  save: string
  duration: number
  paper: string
  ink: string
  accent: string
  panel: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
