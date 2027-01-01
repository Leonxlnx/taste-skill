export interface Options {
  label: string
  instructions: string
  first: number
  align: string
  wrap: boolean
  hover: boolean
  visible: number
  swipe: number
  duration: number
  arrow: boolean
  ruler: boolean
  ticks: number
  font: string
  faceWeight: number
  activeWeight: number
  tracking: number
  scale: number
  paper: string
  transparent: boolean
  ink: string
  arrowColor: string
  ruleColor: string
  near: number
  far: number
  margin: number
  bow: number
  size: number
  auto: boolean
  interval: number
  items: { name: string; key: string; src: string }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
