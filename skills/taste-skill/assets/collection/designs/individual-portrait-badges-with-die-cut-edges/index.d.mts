export interface Options {
  font: string
  label: string
  paper: string
  ink: string
  transparent: boolean
  upright: boolean
  count: number
  first: number
  stampImage: string
  stampSize: number
  points: number
  spacing: number
  scale: number
  tilt: number
  bandHeight: number
  letterSize: number
  seconds: number
  monochrome: number
  shadow: number
  items: ({ src: string; name: string; profile: string; eyeX: number; eyeY: number; crown: number; shape: string; shell: string; window: string; band: string; star: string; angle: number } | { name: string; src: string; profile: string; eyeX: number; eyeY: number; crown: number; shape: string; shell: string; window: string; band: string; star: string; angle: number })[]
  swap: boolean
  printWeight: number
  allCaps: boolean
  spread: number
  stampPaper: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
