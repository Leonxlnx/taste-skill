export interface Options {
  headline: string
  font: string
  weight: number
  tracking: number
  wrap: string
  textScale: number
  leading: number
  position: string
  image: string
  markStyle: string
  markSize: number
  markInk: string
  markLabel: string
  ink: string
  paper: string
  colors: string[]
  pitch: number
  tail: number
  gap: number
  gridOpacity: number
  branches: number
  clearance: number
  centerX: number
  centerY: number
  seed: number
  phase: number
  strength: number
  speed: number
  interactive: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
