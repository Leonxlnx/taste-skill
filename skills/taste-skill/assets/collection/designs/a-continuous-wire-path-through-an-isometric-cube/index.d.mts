export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  light: string
  colors: string[]
  levels: { height: number }[]
  route: { x: number; y: number; level: number; channel: number; opacity: number }[]
  stations: { name: string; shape: string; segment: number; position: number; size: number; face: string; channel: number; image: string }[]
  aperture: number
  opening: number
  blades: number
  lensX: number
  lensY: number
  lensImage: string
  stroke: number
  elbow: number
  gap: number
  arrow: number
  angle: number
  elevation: number
  turn: number
  scale: number
  pulse: number
  direction: string
  phase: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
