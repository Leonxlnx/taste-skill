export interface Options {
  image: string
  label: string
  polarity: string
  fit: string
  copySpace: string
  reserve: number
  feather: number
  zoom: number
  focusX: number
  focusY: number
  rotation: number
  paper: string
  tint: string
  ink: string
  exposure: number
  contrast: number
  relief: number
  angle: number
  grain: number
  seed: number
  interactive: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
