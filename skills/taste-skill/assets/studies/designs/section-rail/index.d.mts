export interface Options {
  title: string
  indexLabel: string
  search: string
  home: string
  empty: string
  cover: string
  intro: string
  /** The first entry opens from the large front-page photograph. */
  entries: Array<{title: string, lead: string, body: string, src: string}>
  ground: string
  ink: string
  accent: string
  paper: string
  highlight: string
  font: string
  duration: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
