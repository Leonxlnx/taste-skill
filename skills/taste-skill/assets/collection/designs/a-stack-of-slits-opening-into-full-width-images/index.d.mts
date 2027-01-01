export interface Options {
  font: string
  captionFont: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  paper: string
  colors: string[]
  ink: string
  items: { name: string; src: string; x: number; y: number }[]
  strip: number
  gutter: number
  spread: number
  caption: boolean
  parallax: number
  controls: boolean
}
export interface Options { resolveImage?: (src: string) => HTMLImageElement | (HTMLCanvasElement & { readonly src: string, readonly naturalWidth: number, readonly naturalHeight: number }) | undefined }

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
