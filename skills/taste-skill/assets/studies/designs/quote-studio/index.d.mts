export interface Options {
  title: string
  text: string
  save: string
  /** Named pairs of six-digit hexadecimal colours. */
  inks: {name: string, from: string, to: string}[]
  /** Poster width in design pixels, before output scaling. */
  width: number
  /** Use 16, 32, 64 or 96 design pixels. */
  padding: number
  darkInk: boolean
  gradient: boolean
  duration: number
  paper: string
  panel: string
  ink: string
  accent: string
  black: string
  white: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
