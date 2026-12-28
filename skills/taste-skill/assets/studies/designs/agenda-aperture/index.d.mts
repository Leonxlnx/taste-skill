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
  /** Omit when an underlying section supplies the backdrop. */
  photo?: Photo
  colors: string[]
  accent?: string
  /** Background of the selected tab. */
  selection?: string
  active?: number
  tabs: {tab:string;heading:string;accent:string;details?:string}[]
}
export interface Chapter { (): void; seek(progress: number): void }
export declare function mount(root: HTMLElement, options: Options): Chapter
