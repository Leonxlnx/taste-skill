export interface Options {
  before: string
  after: string
  frontTitle: string
  frontLine?: string
  reverseTitle: string
  reverseLine?: string
  ink?: string
  paper?: string
  /** Tint of the hot outer edge. */
  ember?: string
  /** Total burn time in milliseconds. */
  duration?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
