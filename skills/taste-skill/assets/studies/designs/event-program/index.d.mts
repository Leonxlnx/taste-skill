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
  name: string
  place: string
  menuLabel: string
  buttons: [string, string]
  intro: string
  cover: Photo
  coverLabel: string
  description: {title:string; text:string}[]
  header: [string, string, string, string, string]
  curtain: import('../corner-curtain/index.mjs').Options
  prints: import('../postcard-stack/index.mjs').Options
  agenda: import('../agenda-aperture/index.mjs').Options
  onChange?: (chapter: number) => void
}
export interface Chapter { (): void; seek(progress: number): void }
export declare function mount(root: HTMLElement, options: Options): Chapter
