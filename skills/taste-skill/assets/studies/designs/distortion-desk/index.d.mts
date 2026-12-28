export interface Photo { src: string; alt: string; position?: string }
export interface Options {
  label?: string
  background?: string
  ink?: string
  font?: string
  /** Scroll distance in panel heights. */
  distance?: number
  /** Resting frame between 0 and 1. */
  start?: number
  /** Control from outside using seek() instead of an inner scroller. */
  controlled?: boolean
  step?: number
  heading: string
  modes?: [string, string, string, string]
  mode?: 0 | 1 | 2 | 3
  amount?: number
  amountLabel?: string
  items: Photo[]
  travel?: number
  parallax?: number
  gap?: number
}
export interface Chapter { (): void; seek(progress: number): void }
export declare function mount(root: HTMLElement, options: Options): Chapter
