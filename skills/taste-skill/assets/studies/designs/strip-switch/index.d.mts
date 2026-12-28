export interface Options {
  heading: string
  subtitle?: string
  strip?: string
  full?: string
  previous?: string
  next?: string
  ink?: string
  paper?: string
  tag?: string
  duration?: number
  frames: { title: string; tone?: string; image: string }[]
}
export declare function mount(root: HTMLElement, options: Options): () => void
