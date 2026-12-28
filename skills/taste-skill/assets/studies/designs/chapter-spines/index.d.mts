export interface Chapter {
  label: string
  subject: string
  src: string
  note?: string
  /** Lettering color used across the expanded menu on hover. */
  color?: string
}
export interface Options {
  title: string
  byline?: string
  menu?: string
  close?: string
  open?: boolean
  ground?: string
  ink?: string
  duration?: number
  chapters: Chapter[]
  onSelect?: (chapter: Chapter, index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
