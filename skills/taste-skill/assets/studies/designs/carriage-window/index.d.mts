export interface Options {
  outside: string
  inside: string
  /** Fractions of the uncropped outside photograph, measured from its top left.
   * x and y give the centre of the passage. */
  opening: { x: number, y: number, width: number, height: number }
  enterLabel: string
  exitLabel: string
  paper?: string
  ink?: string
  light?: string
  /** Travel time through the glass, in milliseconds. */
  duration?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
