export interface Options {
  items: { name: string; src: string; byline: string; alt: string; detail: string; initials: string; link: string; fit: string; x: number; y: number }[]
  first: number
  divisions: number
  angle: number
  pitch: number
  scale: number
  gap: number
  shade: number
  focus: number
  duration: number
  paper: string
  ink: string
  tile: string
  accent: string
  font: string
  captionFont: string
  weight: number
  showSize: boolean
  label: string
  listLabel: string
  cubeLabel: string
  linkLabel: string
  start: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
