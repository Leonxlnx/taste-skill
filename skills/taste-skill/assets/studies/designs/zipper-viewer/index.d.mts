export interface Options {
  title: string
  epoch: string
  medium: string
  /** Start with the detail photographs exposed. */
  expanded: boolean
  views: { src: string; title: string; note: string }[]
  duration: number
  paper: string
  ink: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
