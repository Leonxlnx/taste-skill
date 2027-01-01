export interface Options {
  font: string
  captionFont: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  paper: string
  ink: string
  colors: string[]
  items: { name: string; src: string; textureImage: string; color: string; piece: { src: string; profile: string } }[]
  opened: boolean
  split: number
  edge: number
  rail: number
  seed: number
  grain: number
  fontWeight: number
  indexMarks: boolean
  inkByItem: boolean
  shadow: number
  textureOpacity: number
}
export interface Options { resolveImage?: (src: string) => HTMLImageElement | (HTMLCanvasElement & { readonly src: string, readonly naturalWidth: number, readonly naturalHeight: number }) | undefined }

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
