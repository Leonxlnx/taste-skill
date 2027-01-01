export interface Options {
  font: string
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  text: string
  paper: string
  colors: string[]
  transparent: boolean
  weight: number
  tracking: number
  textWidth: number
  textHeight: number
  aspect: number
  entry: number
  exit: number
  layering: string
  frontMask: string
  angle: number
  objectScale: number
  offsetX: number
  offsetY: number
  contain: boolean
  inset: number
  shadow: string
  shadowAmount: number
  shadowBlur: number
  shadowX: number
  shadowY: number
  turn: number
  travel: number
  photoFill: boolean
  photoX: number
  photoY: number
  frontY: number
  overlap: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
