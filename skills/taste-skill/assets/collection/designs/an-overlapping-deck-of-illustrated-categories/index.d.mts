export interface Options {
  font: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  items: { name: string; src: string }[]
  paper: string
  ink: string
  colors: string[]
  showType: boolean
  count: number
  aspect: number
  size: number
  shoulder: number
  radius: number
  artSize: number
  vivid: number
  haze: number
  shadow: number
  drift: number
  speed: number
  lineup: boolean
  transparent: boolean
  narrowColumns: number
  lean: number
  lift: number
  intro: boolean
  rowPitch: number
  weight: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
