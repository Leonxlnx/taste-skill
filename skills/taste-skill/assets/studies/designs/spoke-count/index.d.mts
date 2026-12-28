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
  total: number
  value: number
  format?: string
  title: string
  caption: string
  source?: { text:string; href:string }
  photo: Photo
  shade?: string
  accent?: string
  duration?: number
  playOnMount?: boolean
}
export interface Chapter { (): void; seek(progress: number): void }
export declare function mount(root: HTMLElement, options: Options): Chapter
