export interface Options {
  paper: string
  colors: string[]
  image: string
  alt: string
  rows: number
  pitch: number
  offset: number
  lead: number
  gap: number
  reverse: boolean
  leadRow: number
  size: number
  speed: number
  seed: number
  transparent: boolean
  solidLead: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
