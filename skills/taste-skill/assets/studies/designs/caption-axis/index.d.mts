export interface Frame {
  title: string
  category: string
  src: string
}
export interface Options {
  title: string
  all?: string
  close?: string
  previous?: string
  next?: string
  duration?: number
  font?: string
  ground?: string
  ink?: string
  accent?: string
  frames: Frame[]
  onSelect?: (frame: Frame, index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
