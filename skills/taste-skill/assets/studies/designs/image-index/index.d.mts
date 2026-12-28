export interface Options {
  title: string
  byMaterial: string
  byObject: string
  /** Shared material names create one group in the text index. */
  entries: Array<{title: string, material: string, src: string}>
  ground: string
  ink: string
  accent: string
  font: string
  /** Reveal time in milliseconds. */
  duration: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
