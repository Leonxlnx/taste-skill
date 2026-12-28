export interface Options {
  title: string
  /** Three short fragments, shown above, to the left of, and below the image. */
  fragments: string[]
  menu: string
  previous: string
  next: string
  search: string
  empty: string
  /** Shared group names form the top-level channels. */
  entries: Array<{group: string, title: string, caption: string, src: string}>
  ground: string
  ink: string
  accent: string
  font: string
  display: string
  duration: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
