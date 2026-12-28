export interface Options {
  title: string
  original: string
  translation: string
  phrases: { who: string; speaker: string; text: string; meaning: string }[]
  paper: string
  ink: string
  warm: string
  cool: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
