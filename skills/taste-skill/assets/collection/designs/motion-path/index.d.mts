export interface Options {
  items: { name: string; src: string; facing: string; level: boolean; pivotX: number; pivotY: number; size: number; delay: number }[]
  route: string
  closed: boolean
  curve: number
  progress: number
  autoplay: boolean
  duration: number
  reverse: boolean
  repeat: boolean
  backdropImage: string
  showBackdrop: boolean
  backdropX: number
  backdropY: number
  shade: number
  centerImage: string
  centerName: string
  showCenter: boolean
  centerX: number
  centerY: number
  centerScale: number
  coverUntil: number
  subjectScale: number
  depth: number
  padding: number
  stroke: number
  dash: number
  shadow: number
  paper: string
  ink: string
  accent: string
  rail: string
  font: string
  captionFont: string
  label: string
  editLabel: string
  doneLabel: string
  allowEditing: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
