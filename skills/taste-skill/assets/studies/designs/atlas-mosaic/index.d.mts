export interface Group {
  title: string
  /** Each series contributes a thumbnail for each image, in reading order. */
  images: string[]
}
export interface Options {
  title: string
  groups: Group[]
  ground?: string
  ink?: string
  /** Time for the large plates to expand, in milliseconds. */
  duration?: number
  onSelect?: (group: Group, imageIndex: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
