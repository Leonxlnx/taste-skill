export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  input: { src: string; name: string; view: string; label: string }
  output: { src: string; name: string; view: string; label: string }
  stages: { name: string; detail: string; explanation: string; src: string; view: string }[]
  first: number
  revision: { from: number; to: number; name: string; explanation: string; short: string }
  label: string
  empty: string
  light: string
  dark: string
  warm: string
  cropX: number
  cropY: number
  zoom: number
  gutter: number
  radius: number
  stroke: number
  duration: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
