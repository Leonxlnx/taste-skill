export interface Options {
  title: string
  image: string
  caption: string
  intro: string
  chapters: { heading: string; text: string }[]
  /** 0 for small, 1 for book size, 2 for large. */
  initialSize: number
  wide: boolean
  dark: boolean
  paper: string
  ink: string
  accent: string
  night: string
  pale: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
