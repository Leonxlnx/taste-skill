export interface Options {
  font: string
  image: string
  zoom: number
  focusX: number
  focusY: number
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  ink: string
  colors: string[]
  symbols: { glyph: string; src: string }[]
  pitch: number
  radius: number
  scatter: number
  coverage: number
  inkWeight: number
  guide: boolean
  speed: number
  seed: number
  grain: number
  life: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
