export interface Options {
  font: string
  label: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  paper: string
  ink: string
  colors: string[]
  items: { name: string; src: string; focusX: number; focusY: number; portrait: string }[]
  frame: { src: string; aspect: number; x: number; y: number; width: number; height: number; radius: number }
  height: number
  aperture: number
  gutter: number
  radius: number
  title: boolean
  glare: number
  shade: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
