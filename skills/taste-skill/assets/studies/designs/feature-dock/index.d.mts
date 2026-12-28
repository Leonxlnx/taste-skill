export interface Series {
  title: string
  location: string
  note: string
  cover: string
  detail: string
}
export interface Options {
  title: string
  portfolio: string
  cover: string
  projects: Series[]
  intro: string
  browse?: string
  returnLabel?: string
  enlarge?: string
  next?: string
  close?: string
  ground?: string
  ink?: string
  accent?: string
  font?: string
  duration?: number
  onSelect?: (project: Series,index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
