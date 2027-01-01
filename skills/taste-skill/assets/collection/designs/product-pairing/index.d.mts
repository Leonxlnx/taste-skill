export interface Options {
  left: { name: string; src: string; alt: string; x: number; y: number; size: number; angle: number; exposure: number }[]
  right: { name: string; src: string; alt: string; x: number; y: number; size: number; angle: number; exposure: number }[]
  initialLeft: number
  initialRight: number
  leftLabel: string
  rightLabel: string
  showNames: boolean
  label: string
  font: string
  weight: number
  paper: string
  ink: string
  leftLight: string
  rightLight: string
  keyLight: string
  match: number
  intensity: number
  rim: number
  gloss: number
  reflection: number
  shadow: number
  spread: number
  size: number
  clearance: number
  follow: boolean
  returnHome: boolean
  pointerX: number
  pointerY: number
  lag: number
  duration: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
