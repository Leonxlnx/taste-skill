export interface Options {
  label: string
  images: {
    src: string
    alt: string
    /** Focus of the image crop in percent. */
    x?: number
    y?: number
    /** Optional title printed on the image. Newlines control line breaks. */
    caption?: string
    placement?: 'top' | 'bottom'
    ink?: string
    weight?: number
  }[]
  paper?: string
  font?: string
  lettering?: string
  captionScale?: number
  /** Approximate number of columns across an unrotated viewport. */
  columns?: number
  compactColumns?: number
  /** Unprojected poster width divided by height. */
  aspect?: number
  /** Gap in multiples of the poster width. */
  gutter?: number
  /** Corner radius as a percentage of the poster width. */
  corner?: number
  /** In-plane rotation, clockwise degrees. */
  angle?: number
  /** Recession from the viewer in degrees. */
  tilt?: number
  /** Perspective distance in multiples of the viewport height. */
  perspective?: number
  /** Horizontal displacement of every other row, in column pitches. */
  stagger?: number
  /** Defocus at the outer edges in pixels at 700px width. */
  edgeBlur?: number
  /** Index of the first poster at the centre, counting from zero. */
  start?: number
  /** Time in milliseconds to move one step. */
  settle?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
