export interface Study {
  title: string
  src: string
  alt: string
}
export interface Subject extends Study {
  parts?: Study[]
}
export interface Options {
  title: string
  menu?: string
  close?: string
  open?: boolean
  ground?: string
  ink?: string
  accent?: string
  duration?: number
  subjects: Subject[]
  onSelect?: (study: Study) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
