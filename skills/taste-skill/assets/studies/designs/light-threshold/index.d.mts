export interface Options {
  before: string
  after: string
  heading: string
  ending: string
  action: string
  back?: string
  /** Highlight tint and shadow base for the negative. */
  light?: string
  dark?: string
  ink?: string
  duration?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
