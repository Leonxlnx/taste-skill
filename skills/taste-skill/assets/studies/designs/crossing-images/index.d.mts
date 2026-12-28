export interface ImageItem { src: string; alt: string }
export interface Options {
  label?: string
  background?: string
  autoplay?: boolean
  items: ImageItem[]
  left?: string
  right?: string
  word?: string
  notes?: string[]
  font?: string
  speed?: number
  size?: number
  parallax?: number
  count?: number
  streak?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
