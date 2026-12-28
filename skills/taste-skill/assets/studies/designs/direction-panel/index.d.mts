export interface Entry {
  title: string
  subtitle: string
  note: string
  src: string
}
export interface Menu {
  title: string
  /** Item and featured numbers are zero-based indexes into entries. */
  groups: { title: string, items: number[] }[]
  feature: string
  featured: number
}
export interface Options {
  title: string
  entries: Entry[]
  menus: Menu[]
  menu?: string
  close?: string
  next?: string
  previous?: string
  open?: string
  duration?: number
  font?: string
  ground?: string
  ink?: string
  accent?: string
  paper?: string
  text?: string
  onNavigate?: (item: Entry,index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
