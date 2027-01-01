import type { Options as FractionOptions, Frame } from '../focal-fraction/index.mjs'

export interface Photograph extends Frame {
  /** Description of the photograph, shown to assistive technology in the viewer. */
  alt: string
  credit: string
  /** Optional portrait crop for the cover. Positions are percentages. */
  compact?: Pick<Frame, 'focusX' | 'focusY' | 'zoom'>
}

export interface Study {
  title: string
  tab: string
  /** Use {count} for the number of pictures in the study and {total} for the whole collection. */
  description: string
  /** The first photograph is the full-bleed cover for this study. */
  photos: Photograph[]
}

export interface Options {
  name: string
  label: string
  indexLabel: string
  closeLabel: string
  studiesLabel: string
  unit: string
  previousLabel: string
  nextLabel: string
  creditLabel: string
  font: string
  textFont: string
  titleWeight: number
  /** Solid background behind the photographic index and viewer. */
  gallery: string
  /** Crossfade length in milliseconds. */
  imageDuration: number
  /** Zero-based opening study. */
  start: number
  /** Ring radius on narrow portrait screens, relative to a width capped at 62.2% of the height. */
  compactRadius: number
  /** Counts come from the collection. A point opens its photograph without changing a count. */
  dial: Omit<FractionOptions, 'label' | 'items' | 'value' | 'total' | 'interactive' | 'onChange'>
  studies: Study[]
  onChange?: (study: Study, index: number) => void
  onPhotograph?: (photo: Photograph, index: number) => void
}
export declare function mount(root: HTMLElement, options: Options): () => void
