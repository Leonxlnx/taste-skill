export interface Frame {
  title: string
  src: string
}
export interface Options {
  title: string
  close?: string
  frames: Frame[]
  /** Fractional enlargement at the outer edges of the reflected images, from 0 to .35. */
  perspective?: number
  duration?: number
  ground?: string
  ink?: string
  accent?: string
  font?: string
  onSelect?: (frame: Frame,index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
