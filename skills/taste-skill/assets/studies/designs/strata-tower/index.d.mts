export interface Options {
  /** Local landscape used behind the tower. */
  image?: string
  title?: string
  prompt?: string
  ink?: string
  clay?: string
  earth?: string
  glint?: string
  light?: string
  /** Between four and ten courses. */
  layers?: number
  /** Blocks per course, from 8 to 19. */
  segments?: number
  /** Separation around the pointer. */
  gap?: number
  /** Ambient turn speed. */
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
