export interface Options {
  title: string
  /** Height in centimeters. Images should show the complete object standing upright. */
  objects: { name: string; image: string; alt: string; date: string; height: number; maker: string; medium: string; shape: string; glaze: string }[]
  paper: string
  ink: string
  accent: string
  rule: string
  duration: number
}
export declare function mount(root: HTMLElement, options: Options): () => void;
