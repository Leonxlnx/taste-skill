export interface Options {
  label: string
  leadImage: string
  showLead: boolean
  surfaceImage: string
  linkImage: string
  paper: string
  ink: string
  accent: string
  metal: string
  font: string
  items: { name: string; src: string; id: string; fill: string; tone: string; price: number; selected: boolean; size: number; angle: number }[]
  finish: string
  rail: string
  selection: string
  showPrices: boolean
  currency: string
  locale: string
  countLabel: string
  previousLabel: string
  nextLabel: string
  leadAngle: number
  leadSize: number
  spacing: number
  size: number
  sag: number
  gauge: number
  shadow: number
  texture: number
  gloss: number
  motion: number
  entrance: boolean
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
