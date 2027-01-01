import type { Options as TreeOptions } from '../topic-tree/index.mjs'

export interface Study {
  /** Stable identifier used by featured, cover and related. */
  id: string
  /** Short leaf label, unique within this topic. */
  name: string
  prompt: string
  teaser: string
  image: string
  alt: string
  /** Horizontal and vertical focus in percent, then magnification for the round detail. */
  crop?: [number, number, number]
  work: string
  artist: string
  date: string
  note: string
  related?: string
}

export interface Topic {
  /** Unique branch label. */
  name: string
  /** Study whose artwork represents the branch. Defaults to its first study. */
  cover?: string
  studies: Study[]
}

export interface Options {
  heading: string
  searchLabel: string
  searchHint: string
  noResults: string
  shuffleLabel: string
  resetLabel: string
  expandLabel: string
  closeLabel: string
  font: string
  headingFont: string
  header: string
  rule: string
  /** Branch art size multiplier. Use zero for a text-only diagram. */
  thumbnailSize: number
  diagram: Omit<TreeOptions, 'groups' | 'onSelect'>
  /** Up to three study IDs for the opening reading list. */
  featured: string[]
  /** Five topics with three studies each suit the open radial arrangement. */
  topics: Topic[]
  onSelect?: (topic: Topic | null, study: Study | null) => void
}
export declare function mount(root: HTMLElement, options: Options): () => void
