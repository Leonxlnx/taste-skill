export interface Options {
  image: string
  alt: string
  title: string
  artist: string
  date: string
  collection: string
  place: string
  openLabel: string
  closeLabel: string
  zoomLabel: string
  paper?: string
  ink?: string
  /** Magnification relative to the expanded print. */
  maxZoom?: number
  phoneTapZoom?: number
  desktopTapZoom?: number
  transitionMs?: number
  /** How long to retain the overview after each interaction. */
  overviewMs?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
