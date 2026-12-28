export interface Options {
  cover: string
  doorImage: string
  inside: string
  heading: string
  title: string
  description?: string
  action: string
  back?: string
  /** Film stock color and transmitted light. */
  stock?: string
  light?: string
  ink?: string
  duration?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
