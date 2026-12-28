export interface ImageItem { src: string; alt: string; title: string; category?: string }
export interface Options {
  label?: string
  background?: string
  autoplay?: boolean
  items: ImageItem[]
  ink?: string
  width?: number
  phoneWidth?: number
  onBack?: () => void
  backLabel?: string
  stride?: number
  brightness?: number
  homeLabel?: string
  nextLabel?: string
  closeLabel?: string
  onSelect?: (item: ImageItem) => void
}
export declare function mount(root: HTMLElement, options: Options): () => void
