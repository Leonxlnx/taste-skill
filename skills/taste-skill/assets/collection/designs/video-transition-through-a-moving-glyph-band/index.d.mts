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
  backImage: string
  rearX: number
  rearY: number
  rearZoom: number
  label: string
  paper: string
  ink: string
  columns: number
  band: number
  blocks: number
  disturbance: number
  weight: number
  threshold: number
  marks: string
  speed: number
  reverse: boolean
  seed: number
  movie: string
  secondMovie: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
