export interface Options {
  label: string
  font: string
  captionFont: string
  paper: string
  ink: string
  track: string
  accent: string
  chapters: { src: string; title: string; credit: string; alt: string; duration: number; focusX: number; focusY: number }[]
  current: number
  loop: boolean
  showCredit: boolean
  showTime: boolean
  showNumbers: boolean
  crest: number
  edges: number
  spread: number
  indicator: number
  stroke: number
  divisions: number
  scale: number
  neighborScale: number
  titleScale: number
  easing: number
  swipe: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
