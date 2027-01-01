export interface Options {
  items: { name: string; detail: string; src: string; portrait: boolean; x: number; y: number; initials: string; path: string; motif: string; color: string; ink: string; angle: number; size: number }[]
  selected: number
  label: string
  paper: string
  colors: string[]
  font: string
  captionFont: string
  showCaption: boolean
  scale: number
  overlap: number
  light: number
  shine: number
  shadow: number
  grain: number
  seed: number
  focusLift: number
  response: number
  follow: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
