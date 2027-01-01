export interface Options {
  label: string
  paper: string
  first: number
  eyeLevel: number
  subjectScale: number
  markScale: number
  brush: number
  markOpacity: number
  edgeTint: number
  sceneZoom: number
  parallax: number
  seconds: number
  grain: number
  seed: number
  items: { name: string; src: string; profile: string; eyeX: number; eyeY: number; scene: string; focusX: number; focusY: number; phoneX: number; phoneY: number; ink: string; edge: string; gesture: string; markImage: string; portrait: number }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
