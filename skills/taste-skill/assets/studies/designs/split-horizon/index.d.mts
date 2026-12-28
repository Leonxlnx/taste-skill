export interface Options {
  label?: string
  heading: string
  before: string
  after: string
  left: string
  right: string
  statement: string
  /** Detail photographs that form the rotating index. */
  plates: string[]
  ink?: string
  paper?: string
  arm?: string
  distance?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
