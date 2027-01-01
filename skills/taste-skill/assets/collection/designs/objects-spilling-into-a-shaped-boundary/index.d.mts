export interface Options {
  frame: { src: string; aspect: number; x: number; y: number; width: number; height: number; radius: number }
  image: string
  paper: string
  colors: string[]
  title: string
  focusX: number
  focusY: number
  items: { name: string; src: string; size: number }[]
  pieces: number
  depth: number
  shoulder: number
  clearance: number
  location: number
  height: number
  spread: number
  bounce: number
  friction: number
  gravity: number
  diameter: number
  density: number
  seed: number
  rest: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
