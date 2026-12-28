export interface Options {
  title: string
  scenes: { name: string; summary: string; lines: { speaker: string; line: string }[] }[]
  /** Milliseconds to scroll to the requested line. */
  duration: number
  paper: string
  ink: string
  accent: string
  marker: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
