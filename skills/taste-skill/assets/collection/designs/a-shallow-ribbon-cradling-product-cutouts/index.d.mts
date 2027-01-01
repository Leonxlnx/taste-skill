export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  items: { src: string; profile: string; height: number; contact: number; foot: number }[]
  baseline: number
  height: number
  gap: number
  band: number
  leftLift: number
  rightLift: number
  roll: number
  threads: number
  sheen: number
  shadow: number
  grain: number
  seed: number
}
export interface Options { resolveImage?: (src: string) => HTMLImageElement | (HTMLCanvasElement & { readonly src: string, readonly naturalWidth: number, readonly naturalHeight: number }) | undefined }

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
