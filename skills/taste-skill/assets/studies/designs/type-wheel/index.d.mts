export type Entry = { title: string; href: string; src?: never } | { title: string; href?: never; src: string; alt: string }
export interface Options {
  label?: string
  close?: string
  background?: string
  ink?: string
  font?: string
  indent?: number
  scale?: number
  start?: number
  items: Entry[]
  onSelect?: (entry: Entry, index: number) => void
}
export declare function mount(root: HTMLElement, options: Options): () => void
