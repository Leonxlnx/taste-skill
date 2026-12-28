export interface ImageItem { src: string; alt: string }
export interface Options {
  label?: string
  background?: string
  autoplay?: boolean
  items: ImageItem[]
  columns?: number
  pitch?: number
  slant?: number
  ratio?: number
  speed?: number
  fringe?: number
  gap?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
