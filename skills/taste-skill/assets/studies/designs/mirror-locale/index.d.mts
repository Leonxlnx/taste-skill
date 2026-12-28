export interface Passage {
  /** Language tag for screen readers and typography. */
  language: string
  name: string
  heading: string
  text: string
}
export interface Options {
  image: string
  /** Left-to-right reading. */
  left: Passage
  /** Right-to-left reading. */
  right: Passage
  paper?: string
  ink?: string
  /** Full change in milliseconds. */
  duration?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
