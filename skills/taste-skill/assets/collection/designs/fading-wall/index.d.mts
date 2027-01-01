export interface Options {
  font?: string
  label: string
  /** Original diary passages in the example. Images are decorative byline thumbnails. */
  quotes: { quote: string; name: string; detail?: string; image?: string }[]
  /** Number of columns in the scrollable wall. Entries fill each row from left to right. */
  columns?: number
  /** Mask widths in percentages of the visible width and height, respectively. */
  sideFade?: number
  topFade?: number
  paper?: string
  card?: string
  ink?: string
  stroke?: string
  muted?: string
  /** Arrow-key scroll duration in milliseconds. Use 0 for instant movement. */
  duration?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void;
