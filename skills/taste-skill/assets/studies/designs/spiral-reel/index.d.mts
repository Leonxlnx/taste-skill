export interface ImageItem { src: string; alt: string }
export interface Options {
  label?: string
  background?: string
  autoplay?: boolean
  onPlayback?: (playing: boolean) => void
  items: ImageItem[]
  ink?: string
  heading: string
  emphasis?: string
  ending: string
  perTurn?: number
  pitch?: number
  speed?: number
  ratio?: number
  start?: number
}
export declare function mount(root: HTMLElement, options: Options): { (): void; togglePlayback?(): void }
