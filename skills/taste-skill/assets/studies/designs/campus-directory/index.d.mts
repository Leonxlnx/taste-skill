export interface Options {
  title: string
  headline: string
  cover: string
  introduction: string
  menu: string
  close: string
  back: string
  quick: string
  chapters: Array<{title: string, intro: string, src: string, items: Array<{name: string, body: string}>}>
  /** Zero-based chapter indices. Each shortcut opens the first item directly. */
  shortcuts: number[]
  font: string
  display: string
  ground: string
  ink: string
  accent: string
  duration: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
