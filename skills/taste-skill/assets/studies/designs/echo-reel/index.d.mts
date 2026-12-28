export interface Options {
  /** Local photographs or prints in reel order. */
  images?: string[]
  /** Caption per image. */
  titles?: string[]
  title?: string
  /** Upper background and lettering. */
  colors?: string[]
  /** Background softness in CSS pixels. */
  blur?: number
  /** Relative size of the sharp thumbnails. */
  scale?: number
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
