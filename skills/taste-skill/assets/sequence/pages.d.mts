/** Build-time layouts, with DOM order preserved on smaller screens. */
export type PhotoSlot = 'heading' | 'work' | 'other' | 'context'
export type PhotoOrder =
  | 'context work'
  | 'context work other'
  | 'heading work'
  | 'heading work context'
  | 'heading work other'
  | 'heading work other context'
  | 'other context work'
  | 'other work'
  | 'other work context'
  | 'work'
  | 'work context'
  | 'work heading'
  | 'work heading other'
  | 'work other'
  | 'work other context'
export declare const photoOrders: readonly PhotoOrder[]

export interface PhotoSettings {
  /** An integer from zero through 4294967295. Save the first seed to replay a draw. */
  seed?: number
  /** Allow still photos to meet or overlap. Leave off for controls or captions on the pictures. */
  overlap?: boolean
  /** Natural width divided by height, one entry per picture in reading order. */
  ratios?: readonly number[]
}

export interface PhotoGroup {
  className: string
  slots: PhotoSlot[]
  layout: string
  mirror: boolean
}

export interface PhotoLayout {
  seed: number
  groups: PhotoGroup[]
  /** Unpopulated markup for a single .ts-flow. Provide copy and media in slot order. */
  html: string
  /** Styles for this layout. Include only the selected layout in the document. */
  css: string
}

export declare function photoSequence(groups: readonly PhotoOrder[], options?: PhotoSettings): PhotoLayout
export declare function photoEditions(
  groups: readonly PhotoOrder[],
  /** Count defaults to five. Choose an integer in the range 1 through 16. */
  options?: PhotoSettings & {count?: number}
): PhotoLayout[]
