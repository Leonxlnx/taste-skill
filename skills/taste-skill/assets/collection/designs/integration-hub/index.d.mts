export interface Options {
  font: string
  paper: string
  ink: string
  colors: string[]
  centerImage: string
  centerName: string
  first: number
  ports: { name: string; src: string; color: string; x: number; y: number; reverse: boolean; light: boolean }[]
  layout: string
  hub: number
  signal: number
  pitch: number
  speed: number
  grid: number
  iconSize: number
  spread: number
  brightness: number
  centerLight: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
