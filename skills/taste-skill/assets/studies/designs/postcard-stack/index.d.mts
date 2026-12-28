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
  grain?: number
  /** Positions in percent of each layout. The optional last value is the angle in degrees. */
  items: Array<Photo & {
    wide: [number, number, number, number, number?]
    narrow?: [number, number, number, number, number?]
    at?: number
    fit?: 'cover' | 'contain'
    mount?: string
  }>
}
export interface Chapter { (): void; seek(progress: number): void }
export declare function mount(root: HTMLElement, options: Options): Chapter
