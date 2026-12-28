export interface Term { title: string; src: string }
export interface Section { title: string; items: Term[] }
export interface Options {
  title: string
  sets: Section[]
  caption: string
  /** Number of groups in the left half, defaults to half of all groups. */
  columnsAt?: number
  menu?: string
  close?: string
  search?: string
  empty?: string
  duration?: number
  ground?: string
  ink?: string
  muted?: string
  paper?: string
  font?: string
  onNavigate?: (item: Term,section: Section) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
