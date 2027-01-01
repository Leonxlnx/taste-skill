export interface Options {
  label: string
  paper: string
  transparent: boolean
  master: string
  layout: string
  scale: number
  portraitWidth: number
  eyesX: number
  eyesY: number
  angle: number
  colors: string[]
  ink: number
  screen: number
  stipple: number
  originalScale: number
  items: { key: string; src: string; title: string; year: string; artist: string; credit: string; kind: string; leftEyeX: number; leftEyeY: number; rightEyeX: number; rightEyeY: number; x: number; y: number; width: number }[]
  regions: { work: string; x: number; y: number; width: number; height: number; finish: string; shiftX: number; shiftY: number }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
