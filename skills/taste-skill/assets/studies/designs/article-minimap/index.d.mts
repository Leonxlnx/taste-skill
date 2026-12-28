export interface Options {
  title: string
  intro: string
  /** Level 2 indents a subheading. Blank image strings omit the figure. */
  chapters: { heading: string; level: number; text: string; image: string; caption: string }[]
  /** Milliseconds to travel between chapters. */
  duration: number
  paper: string
  ink: string
  accent: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
