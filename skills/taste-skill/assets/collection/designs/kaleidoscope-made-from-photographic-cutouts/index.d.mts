export interface Options {
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  profile: string
  detailImage: string
  detailProfile: string
  count: number
  contactAX: number
  contactAY: number
  contactBX: number
  contactBY: number
  mirror: boolean
  order: string
  scale: number
  angle: number
  speed: number
  spin: number
  innerCount: number
  innerSize: number
  innerRadius: number
  twist: number
  innerSpeed: number
  opening: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
