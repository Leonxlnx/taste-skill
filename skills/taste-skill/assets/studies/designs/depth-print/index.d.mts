export interface Options {
  /** Local landscape photographs. */
  images?: string[]
  /** Heading in image order. */
  titles?: string[]
  /** Caption in image order. */
  notes?: string[]
  eyebrow?: string
  colors?: string[]
  /** Shift at the front of the scene as a proportion of the image width. */
  depth?: number
  /** Height of the virtual horizon as a fraction from the top. */
  horizon?: number
  /** How quickly the virtual camera follows a gesture. */
  response?: number
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
