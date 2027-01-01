export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  src: string
  selected: number
  panelName: string
  stroke: number
  dot: number
  markers: { x: number; y: number; label: string; note: string; tone: number }[]
  controls: boolean
  legend: boolean
  weight: number
}
export interface Options { resolveImage?: (src: string) => HTMLImageElement | (HTMLCanvasElement & { readonly src: string, readonly naturalWidth: number, readonly naturalHeight: number }) | undefined }

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
