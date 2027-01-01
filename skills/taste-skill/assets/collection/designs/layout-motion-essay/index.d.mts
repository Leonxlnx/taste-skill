import type { Options as CoverOptions, Photograph } from '../headline-flock/index.mjs'
import type { Options as IndexOptions, Fragment } from '../photo-wreath/index.mjs'

export interface Plate extends Photograph {
  title: string
  paragraph: string
  credit: string
  /** Preferred width divided by height for the reading spread. */
  fullRatio: number
  /** Optional cover stacking order. Values over 25 sit above the lead photograph. */
  layer?: number
  /** The cover crop supplies the image, its ratio and its description to the index. */
  index: Pick<Fragment, 'width' | 'radius' | 'gap'>
  /** Optional colour sample placed immediately after the photograph on the ring. */
  swatch?: Omit<Fragment, 'image' | 'alt'>
}

export interface Options {
  publication: string
  label: string
  readLabel: string
  coverLabel: string
  indexLabel: string
  closeLabel: string
  nextLabel: string
  creditLabel: string
  /** Interface, essay and credit font family. */
  font: string
  /** Jump to a plate and rotate the index, in milliseconds. */
  pageDuration: number
  indexDuration: number
  /** Number of leading plates to layer across the cover. The index lists all plates. */
  coverCount: number
  /** Cover lines and art direction. The plates also provide its photographs. */
  cover: Omit<CoverOptions, 'photos' | 'heading'>
  /** The text in the centre of the index comes from the plate titles. */
  index: Pick<IndexOptions, 'label' | 'diameter' | 'scale' | 'rotation' | 'travel' | 'start' | 'scrollLength' | 'grain'>
  plates: Plate[]
  /** The cover sends null and an index of -1. */
  onChapter?: (plate: Plate | null, index: number) => void
}
export declare function mount(root: HTMLElement, options: Options): () => void
