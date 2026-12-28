export interface Pair {
  title: string
  material: string
  note: string
  left: string
  right: string
}
export interface Options {
  title: string
  category: string
  grid?: string
  index?: string
  close?: string
  projects: Pair[]
  duration?: number
  ground?: string
  ink?: string
  accent?: string
  font?: string
  display?: string
  onSelect?: (pair: Pair,index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
