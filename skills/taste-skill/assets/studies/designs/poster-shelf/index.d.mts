export interface Book {
  title: string
  credit?: string
  src: string
  tint?: string
  /** Width divided by height, also used to determine the length of the spine. */
  ratio?: number
}
export interface Options {
  title: string
  heading: string
  covers?: string
  spines?: string
  close?: string
  books: Book[]
  duration?: number
  ground?: string
  ink?: string
  accent?: string
  font?: string
  onSelect?: (book: Book,index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
