export interface Link {
  label: string
  title: string
  src: string
}
export interface Options {
  title: string
  links: Link[]
  open?: boolean
  action?: string
  menu?: string
  close?: string
  ground?: string
  ink?: string
  /** Length of a complete text wave, in milliseconds. */
  duration?: number
  onSelect?: (link: Link, index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
