export interface Options {
  title: string
  pass: string
  date: string
  time: string
  location: string
  city: string
  seatLabel: string
  seat: string
  edition: string
  image: string
  focusX: number
  focusY: number
  tint: number
  emblemImage: string
  showEmblem: boolean
  petals: number
  programme: { time: string; event: string }[]
  backLabel: string
  frontLabel: string
  reverse: boolean
  font: string
  captionFont: string
  weight: number
  paper: string
  stub: string
  ink: string
  surface: string
  perforations: number
  cornerRadius: number
  inset: number
  grain: number
  seed: number
  duration: number
  copyWeight: number
}
export interface Options { resolveImage?: (src: string) => HTMLImageElement | (HTMLCanvasElement & { readonly src: string, readonly naturalWidth: number, readonly naturalHeight: number }) | undefined }

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
