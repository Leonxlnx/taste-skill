export interface Options {
  title: string
  open: string
  close: string
  next: string
  /** Set preview to show an alternate viewpoint when a link is focused. */
  views: Array<{name: string, description: string, src: string, preview?: string}>
  ground: string
  ink: string
  accent: string
  font: string
  duration: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
