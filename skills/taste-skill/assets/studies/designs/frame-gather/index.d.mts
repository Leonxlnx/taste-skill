export interface Options {
  /** Local photographs in filmstrip order. */
  images?: string[]
  /** Zero-based index of the image that carries into the story. */
  feature?: number
  title?: string
  italic?: string
  headline?: string
  description?: string
  /** Background, title and story heading colors. */
  colors?: string[]
  /** Space between frames relative to the width of the scrollport. */
  gap?: number
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
