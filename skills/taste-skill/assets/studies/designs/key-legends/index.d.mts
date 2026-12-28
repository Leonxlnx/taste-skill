export interface Options {
  title: string
  note: string
  columns: number
  /** Labels follow a 3×3 grid in reading order. Both colours use six-digit hex notation. */
  keys: { labels: string[]; plastic: string; legend: string }[]
  duration: number
  paper: string
  ink: string
  stock: string
  accent: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
