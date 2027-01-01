export interface Options {
  font: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  items: { name: string; src: string; backImage: string; x: number; y: number; backX: number; backY: number }[]
  paper: string
  ink: string
  colors: string[]
  divider: number
  aperture: number
  gutter: number
  zoom: number
  parallax: number
  showType: boolean
  speed: number
  sway: number
  wash: number
  fullBleed: boolean
  turnPortrait: boolean
  stitch: boolean
  fastener: boolean
  zipOpen: number
  teethScale: number
  tapeColor: string
  pullColor: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
