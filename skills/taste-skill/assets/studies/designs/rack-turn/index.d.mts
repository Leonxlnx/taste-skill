export interface Options {
  title: string
  note: string
  front: string
  back: string
  garments: { name: string; fabric: string; front: string; back: string }[]
  duration: number
  paper: string
  ink: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
