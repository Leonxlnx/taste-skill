export interface Options {
  title: string
  description: string
  /** Portrait images work best. An exposure graph is calculated from each frame. */
  frames: { name: string; image: string; alt: string }[]
  paper: string
  ink: string
  accent: string
  studio: string
  duration: number
}
export declare function mount(root: HTMLElement, options: Options): () => void;
