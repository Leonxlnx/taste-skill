export interface Chapter {
  title: string
  src: string
  alt: string
  tint?: string
}
export interface Options {
  title: string
  intro: string
  chapters: Chapter[]
  menu?: string
  close?: string
  /** Start with the sheet in view. */
  open?: boolean
  ground?: string
  ink?: string
  duration?: number
  onSelect?: (chapter: Chapter, index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
