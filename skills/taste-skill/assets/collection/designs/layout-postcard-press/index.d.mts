import type { Print, Options as Spread } from '../print-spread/index.mjs'

export interface Piece extends Print {
  /** The source artwork, artist and the object it appears on. */
  title: string
  artist: string
  material: string
  observation: string
  /** Relative position of the crop within the available overscan. */
  focusX: number
  focusY: number
  /** Controls the printed typography and framing inside this piece. */
  format: 'letter' | 'night' | 'sleeve' | 'folio' | 'proof' | 'landscape' | 'portrait' | 'label' | 'ticket'
}

export interface Options {
  brand: string
  edition: string
  series: string
  airmail: string
  postcard: string
  introduction: string
  collectionCredit: string
  instructions: string
  navigationLabel: string
  tableLabel: string
  indexLabel: string
  writeLabel: string
  menuLabel: string
  aboutLabel: string
  inkLabel: string
  resetLabel: string
  closeLabel: string
  previousLabel: string
  nextLabel: string
  toLabel: string
  toPlaceholder: string
  messageLabel: string
  messagePlaceholder: string
  recipientLimit: number
  messageLimit: number
  flipLabel: string
  saveLabel: string
  fileType: string
  saveError: string
  font: string
  displayFont: string
  compactFont: string
  blue: string
  accent: string
  gold: string
  /** Zero-based selection when starting a new postcard from the table. */
  startPrint: number
  /** Drawing resolution, in pixels, independent of the displayed paper size. */
  sheetWidth: number
  /** The downloaded image contains two 3 by 2 faces, one above the other. */
  postcardWidth: number
  spread: Omit<Spread, 'prints'> & { prints: Piece[] }
  onInspect?: (piece: Piece, index: number) => void
  onSave?: (piece: Piece, image: Blob) => void
}
export declare function mount(root: HTMLElement, options: Options): () => void
