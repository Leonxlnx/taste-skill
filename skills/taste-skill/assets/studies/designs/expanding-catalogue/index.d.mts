export interface Options {
  heading: string
  /** Focus is the horizontal crop point as a percentage of the photograph. */
  items: { name: string; image: string; alt: string; focus: number; notes: { label: string; value: string }[] }[]
  initial: number
  paper: string
  ink: string
  accent: string
  duration: number
}
export declare function mount(root: HTMLElement, options: Options): () => void;
