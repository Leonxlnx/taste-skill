export interface Options {
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  profile: string
  gearImage: string
  finish: string
  showGrid: boolean
  showAccents: boolean
  showRope: boolean
  gridAngle: number
  gridSpacing: number
  perspective: number
  gridWeight: number
  gridColor: string
  gridOpacity: number
  scale: number
  positionX: number
  positionY: number
  gearX: number
  gearY: number
  gearSize: number
  gearAngle: number
  ropeX: number
  ropeY: number
  outline: number
  texture: number
  drift: number
  accents: { shape: string; x: number; y: number; size: number; tilt: number; ink: number; pattern: string }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
