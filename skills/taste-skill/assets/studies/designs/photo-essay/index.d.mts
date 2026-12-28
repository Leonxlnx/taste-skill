import type {Chapter} from '../photo-headline/index.mjs'
export interface Options {
  label?: string
  distance?: number
  headline: import('../photo-headline/index.mjs').Options
  passage: import('../photo-passage/index.mjs').Options
  question: import('../question-orbit/index.mjs').Options
  result: import('../spoke-count/index.mjs').Options
}
export declare function mount(root: HTMLElement, options: Options): Chapter
