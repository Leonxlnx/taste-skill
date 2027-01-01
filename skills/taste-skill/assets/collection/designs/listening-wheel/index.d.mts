export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  accent: string
  buttonInk: string
  first: number
  visible: number
  bow: number
  spacing: number
  size: number
  artwork: number
  duration: number
  fade: number
  showDownload: boolean
  items: { name: string; label: string; src: string; audio: string }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
