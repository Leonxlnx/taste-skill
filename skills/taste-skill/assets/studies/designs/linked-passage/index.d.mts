export interface Reference {
  before: string
  phrase: string
  src: string
  alt: string
  title: string
  artist: string
  year: string
}
export interface Options {
  label: string
  font: string
  captionFont: string
  background: string
  ink: string
  accent: string
  initial?: number
  size?: number
  duration?: number
  passages: Reference[]
  after: string
  onChange?: (index: number, work: Reference) => void
}
export declare function mount(root: HTMLElement, options: Options): () => void
