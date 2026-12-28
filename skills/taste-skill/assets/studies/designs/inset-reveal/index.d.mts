export interface ImageItem { src: string; alt: string }
export interface Options {
  label?: string
  background?: string
  autoplay?: boolean
  items: ImageItem[]
  ratio?: number
  start?: number
  zoom?: number
  growth?: number
  tilt?: number
  interval?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
