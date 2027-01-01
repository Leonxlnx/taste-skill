export interface Options {
  first: number
  items: { name: string; src: string; paper: string; ink: string }[]
  transition: string
  label: string
  help: string
  media: string
  backOpacity: number
  focusX: number
  focusY: number
  word: boolean
  font: string
  weight: number
  tracking: number
  wordWidth: number
  wordHeight: number
  baseline: number
  transparent: boolean
  fit: number
  height: number
  centerX: number
  centerY: number
  rotation: number
  tilt: number
  shadowInk: string
  shadow: number
  shadowHeight: number
  gesture: boolean
  gestureImage: string
  gripImage: string
  originalHand: boolean
  handAngle: number
  handSize: number
  handInk: string
  handFill: string
  tipX: number
  tipY: number
  contactX: number
  contactY: number
  hint: boolean
  interactive: boolean
  travel: number
  lift: number
  throw: number
  slope: number
  duration: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
