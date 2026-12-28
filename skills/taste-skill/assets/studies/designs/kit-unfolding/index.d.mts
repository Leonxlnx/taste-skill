export interface Options {
  title: string
  intro: string
  story: string
  details: string
  summary: string
  items: { name: string; detail: string }[]
  /** Use a product photograph against white for the tinted background. */
  image: string
  alt: string
  paper: string
  ink: string
  accent: string
  /** Height of the scroll track in multiples of the component height. */
  travel: number
}
export declare function mount(root: HTMLElement, options: Options): () => void;
