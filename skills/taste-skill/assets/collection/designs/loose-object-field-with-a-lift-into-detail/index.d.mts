export interface Options {
  font: string
  captionFont: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  opened: boolean
  paper: string
  ink: string
  colors: string[]
  items: { src: string; name: string; x: number; y: number; radius: number; size: number }[]
  size: number
  scatter: number
  shadow: number
  detail: number
  pane: number
  rotation: number
  seed: number
  fontWeight: number
  clearWidth: number
  clearHeight: number
  openText: string
  overviewText: string
  gather: boolean
}
export interface Options { resolveImage?: (src: string) => HTMLImageElement | (HTMLCanvasElement & { readonly src: string, readonly naturalWidth: number, readonly naturalHeight: number }) | undefined }

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
