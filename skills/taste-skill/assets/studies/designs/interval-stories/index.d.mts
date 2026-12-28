export interface Frame {
  src: string
  alt: string
  title: string
  label?: string
  /** Optional silent clip. The still is used as poster and fallback. */
  video?: string
  place?: 'left' | 'right' | 'top'
  position?: string
  tone?: 'light' | 'dark'
  seconds?: number
}
export interface Options {
  heading: string
  items: Frame[]
  play?: string
  pause?: string
  description?: string
  initial?: number
  seconds?: number
  autoplay?: boolean
  zoom?: number
  font?: string
  captionFont?: string
  radius?: number
  paper?: string
  ink?: string
  onChange?: (index: number, item: Frame) => void
  onPlayback?: (playing: boolean) => void
}
export function mount(root: HTMLElement, options: Options): () => void
