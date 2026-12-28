export interface Options {
  title: string
  description: string
  prints: { src: string; name: string; caption: string }[]
  duration: number
  paper: string
  ink: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
