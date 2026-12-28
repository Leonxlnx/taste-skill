export interface Frame {
  title: string
  subject: string
  note: string
  src: string
}
export interface Options {
  title: string
  heading: string
  frames: Frame[]
  /** Zero-based starting position. */
  start?: number
  close?: string
  duration?: number
  font?: string
  ground?: string
  ink?: string
  accent?: string
  onSelect?: (frame: Frame,index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
