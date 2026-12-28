export interface Options {
  label: string
  heading: string
  faq: string
  paper?: string
  ink?: string
  /** Scroll travel in multiples of the viewport height. */
  distance?: number
  /** Up to three comparable choices, in reading order. */
  choices: { title: string; description: string; image: string; tone?: string; ink?: string }[]
  questions: { question: string; answer: string; image?: string }[]
}
export declare function mount(root: HTMLElement, options: Options): () => void
