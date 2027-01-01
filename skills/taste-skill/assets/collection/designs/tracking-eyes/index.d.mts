export interface Options {
  image: string
  eyes: { name: string; x: number; y: number; width: number; height: number; angle: number; skew: number; pupil: number; travelX: number; travelY: number; delay: number; lashCount: number }[]
  artwork: string
  fit: string
  scale: number
  focusX: number
  focusY: number
  label: string
  paper: string
  transparent: boolean
  shadow: number
  white: string
  ink: string
  lid: string
  iris: string
  irisWidth: number
  glint: number
  outline: number
  roundness: number
  word: string
  font: string
  wordColor: string
  autoLetters: boolean
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  convergence: number
  blink: number
  interval: number
  duration: number
  decoration: boolean
  headroom: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
