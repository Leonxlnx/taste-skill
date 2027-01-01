export interface Endpoint {
  title: string
  /** Dark-on-transparent symbols turn white unless preserveColor is set. */
  src: string
  color: string
  preserveColor?: boolean
}
export interface Options {
  font?: string
  /** Caption weight, 100–900. */
  fontWeight?: number
  bankSpacing?: number
  hubPortSpread?: number
  elbow?: number
  stagger?: number
  lineWeight?: number
  dash?: number
  image: string
  alt: string
  label: string
  inputs: Endpoint[]
  outputs: Endpoint[]
  background: string
  panel: string
  grid: string
  line: string
  text: string
  signal: string
  /** Number of pixels across the center image, from 8 to 96. */
  resolution: number
  scale: number
  endpointSize: number
  speed: number
  interactive: boolean
  onSelect?: (node: Endpoint | null, side: 'inputs' | 'outputs' | null) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
