export interface ImageItem { src: string; alt: string }
export interface Options {
  label?: string
  background?: string
  autoplay?: boolean
  items: ImageItem[]
  ratio?: number
  panels?: number
  interval?: number
  gap?: number
  zoom?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
