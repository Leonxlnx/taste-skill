export interface Options {
  /** A single letter or numeral. The zoom centres on a solid part of its stroke. */
  glyph: string
  image: string
  phoneImage?: string
  /** Optional silent clip. The photograph doubles as a poster. */
  video?: string
  phoneVideo?: string
  alt: string
  label: string
  font: string
  weight: number
  surround: string
  control: string
  /** Preferred vertical positions of the zoom origin, as percentages. */
  pivot: number
  phonePivot: number
  /** Horizontal crop positions of the underlying image or clip in percent. */
  focus: number
  phoneFocus: number
  /** Scroll distance in component heights, between 0.5 and 4. */
  travel: number
  /** Seconds per camera pass when a still is used. */
  seconds: number
  phoneSeconds: number
  showLabel: string
  pauseLabel: string
  playLabel: string
}
export declare function mount(root: HTMLElement, options: Options): () => void
