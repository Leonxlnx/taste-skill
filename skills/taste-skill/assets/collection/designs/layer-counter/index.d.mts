export interface Variant {
  key: string
  name: string
  views: Record<string, string>
}
export interface Part {
  key: string
  first: string
  label?: string
  /** Vertical lift as a percentage of the common frame. */
  lift?: number
  /** Keys of parts to move slightly when this part changes. */
  supports?: string[]
}
export interface Options {
  /** The built-in view uses these. For custom markup style the host directly. */
  paper?: string
  ink?: string
  font?: string
  ratio?: number
  parts: Part[]
  items: Variant[]
  initial?: Record<string, string>
  advance?: boolean
  /** Decode nearby alternatives in advance for sets of at most 12 views, when data saving is off. */
  preload?: boolean
  onChange?: (chosen: Record<string, Variant>, active: Part, changed: Part | null) => void
  announce?: (chosen: Record<string, Variant>, active: Part) => string
  describe?: (chosen: Record<string, Variant>) => string
}
export declare function mount(root: HTMLElement, options: Options): () => void
