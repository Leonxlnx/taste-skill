export interface Route {
  title: string
  src: string
  description: string
}
export interface Group {
  title: string
  items: Route[]
}
export interface Options {
  title: string
  groups: Group[]
  /** Global index into all routes, read in group order. */
  feature?: number
  /** Up to three global route indexes. */
  shortcuts?: number[]
  open?: string
  close?: string
  featured?: string
  contrast?: string
  search?: string
  empty?: string
  duration?: number
  font?: string
  display?: string
  ground?: string
  ink?: string
  accent?: string
  paper?: string
  onNavigate?: (item: Route,index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
