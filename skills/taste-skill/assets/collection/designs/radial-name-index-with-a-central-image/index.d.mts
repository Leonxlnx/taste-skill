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
  items: { name: string; src: string }[]
  inner: number
  print: number
  size: number
  typeScale: number
  faceSize: number
  angle: number
  turn: boolean
  hover: boolean
  weight: number
  labelWeight: number
  activeWeight: number
  showCenterLabel: boolean
  layout: string
  arc: number
  dialColor: string
  rim: number
  reflection: number
  divisions: number
  warning: number
  sweep: boolean
  printAspect: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
