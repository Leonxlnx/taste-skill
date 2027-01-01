import type { Options as Icons } from '../inline-symbols/index.mjs'

export interface Entry {
  title: string
  text: string
  image: string
  alt: string
  focusX: number
  focusY: number
}

export interface Options {
  headline: string
  label: string
  previous: string
  next: string
  font: string
  paper: string
  ink: string
  line: string
  accent: string
  /** Percent of the desktop spread reserved for the photograph. */
  photoWidth: number
  /** Body text scale. */
  measure: number
  start: number
  icons: Omit<Icons, 'background'>
  entries: Entry[]
  onChange?: (entry: Entry, index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
