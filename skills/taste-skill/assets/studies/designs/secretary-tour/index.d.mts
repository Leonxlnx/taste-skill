export interface Options {
  title: string
  period: string
  /** Pin positions use percentages of the visible photograph. */
  views: { src: string; name: string; points: { x: number; y: number; name: string; note: string; src: string }[] }[]
  duration: number
  paper: string
  ink: string
  card: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
