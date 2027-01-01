import type { Options as Turntable } from '../turntable-with-fixed-macro-views/index.mjs'

export interface Specification {
  name: string
  value: string
}
export interface ProductView {
  title: string
  /** One-based index into turntable.items. */
  frame: number
  rows: Specification[]
  /** Fixed crop in the original image, in fractions of the source dimensions. */
  detail?: Omit<Turntable['details'][number], 'frame'>
}
export interface Options {
  product: string
  font: string
  paper: string
  ink: string
  muted: string
  accent: string
  rule: string
  headingScale: number
  headingWeight: number
  tracking: number
  uppercase: boolean
  sectionLabel: string
  viewLabel: string
  previousLabel: string
  nextLabel: string
  inspectLabel: string
  returnLabel: string
  /** Zero-based index into views. */
  start: number
  turntable: Pick<Turntable, 'font' | 'captionFont' | 'label' | 'wrap' | 'swipe' | 'duration' | 'colors' | 'size' | 'depth'> & {
    /** Optional horizontal framing adjustment, as a fraction of the stage width. */
    items: Array<Turntable['items'][number] & { offsetX?: number }>
  }
  views: ProductView[]
  onView?: (view: ProductView, index: number) => void
  onRotate?: (frame: number) => void
  onInspect?: (view: ProductView, inspecting: boolean) => void
}
export declare function mount(root: HTMLElement, options: Options): () => void
