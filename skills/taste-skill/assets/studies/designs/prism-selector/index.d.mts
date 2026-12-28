export interface Study {
  title: string
  series: string
  src: string
}
export interface Options {
  title: string
  question: string
  all?: string
  close?: string
  previous?: string
  next?: string
  ground?: string
  ink?: string
  /** Settling time after changing category or study. */
  duration?: number
  studies: Study[]
  onSelect?: (study: Study, index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
