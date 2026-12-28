export interface Print {
  title: string
  src: string
  place: string
  text: string
  artist: string
}
export interface Options {
  title: string
  subtitle: string
  prints: Print[]
  /** Start with the index expanded. */
  open?: boolean
  drag?: string
  action?: string
  close?: string
  ground?: string
  ink?: string
  accent?: string
  duration?: number
  onSelect?: (print: Print, index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
