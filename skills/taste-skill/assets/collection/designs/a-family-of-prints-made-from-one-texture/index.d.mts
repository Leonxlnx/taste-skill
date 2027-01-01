export interface Options {
  font: string
  captionFont: string
  paper: string
  colors: string[]
  image: string
  name: string
  subtitle: string
  location: string
  edition: string
  volume: string
  contact: string
  rotation: number
  zoom: number
  mask: string
  density: number
  margin: number
  inkDrop: number
  first: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
