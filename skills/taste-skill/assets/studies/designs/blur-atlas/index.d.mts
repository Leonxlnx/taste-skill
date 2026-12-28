export interface Entry {
  title: string
  src: string
}
export interface Options {
  title: string
  entries: Entry[]
  close?: string
  /** Maximum heading blur during a drag, in CSS pixels. */
  blur?: number
  duration?: number
  ground?: string
  ink?: string
  accent?: string
  font?: string
  onSelect?: (entry: Entry,index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
