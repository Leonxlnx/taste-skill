export interface Options {
  label: string
  /** Supply a local image or use label as a native wordmark. Newlines create stacked names. */
  marks: {
    label: string
    src?: string
    font?: string
    weight?: number
    italic?: boolean
    /** Text size in percent of the cell width. Image width also follows this scale. */
    size?: number
    /** Letter spacing in em. */
    tracking?: number
  }[]
  /** Zero-based mark and its initial horizontal position in percent. */
  start?: number
  align?: number
  paper?: string
  ink?: string
  stroke?: string
  /** Arrow-key scroll duration in milliseconds. Use 0 for instant movement. */
  duration?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void;
