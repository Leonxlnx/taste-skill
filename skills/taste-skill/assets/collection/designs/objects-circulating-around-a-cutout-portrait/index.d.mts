export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  sky: string
  mount: string
  colors: string[]
  model: { name: string; src: string; profile: string; eyeX: number; eyeY: number }
  items: { src: string; profile: string; name: string; size: number; tilt: number; lead: number }[]
  botanicals: { name: string; src: string; x: number; y: number; angle: number; size: number }[]
  speed: number
  scale: number
  phase: number
  radiusX: number
  radiusY: number
  incline: number
  portrait: number
  portraitAspect: number
  zoom: number
  monochrome: number
  depth: number
  pixels: number
  botanicalTint: number
  atlas: boolean
  atlasX: number
  atlasY: number
  columns: number
  rows: number
  botanicalPrint: boolean
  transparent: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
