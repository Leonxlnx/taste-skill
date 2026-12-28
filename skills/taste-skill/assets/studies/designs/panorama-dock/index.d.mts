export interface Stop {
  label: string
  title: string
  description: string
  src: string
}
export interface Options {
  title: string
  subtitle?: string
  menu?: string
  close?: string
  /** Start with the photographic menu raised. */
  open?: boolean
  ground?: string
  ink?: string
  duration?: number
  stops: Stop[]
  onSelect?: (stop: Stop, index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
