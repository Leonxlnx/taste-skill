export interface Frame {
  title: string
  src: string
  artist: string
  section: string
  description: string
  /** Horizontal crop position, from 0 to 100. */
  focus?: number
}
export interface Options {
  title: string
  menu?: string
  register?: string
  close?: string
  /** One compact destination is derived from each distinct section name. */
  frames: Frame[]
  ground?: string
  ink?: string
  stock?: string
  duration?: number
  onSelect?: (frame: Frame, index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
