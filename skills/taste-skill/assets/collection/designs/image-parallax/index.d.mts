export interface DepthLayer {
  count: number
  /** Projected width and orbit radii in fractions of the short stage dimension. */
  width: number
  radiusX: number
  radiusY: number
  centerY: number
  /** Clockwise angle from the right, in degrees. */
  phase: number
}

export interface Study {
  image: string
  alt: string
  title: string
  /** Screen blends a light silhouette photographed against black over the paper. */
  treatment: 'photo' | 'upper' | 'lower' | 'margin' | 'screen'
  paper: string
  ink: string
  font: string
  weight: number
  /** Percentage of the individual print width. */
  fontSize: number
}

export interface Options {
  label: string
  background: string
  /** Width divided by height for every print. */
  ratio: number
  size: number
  /** Number of distant prints, beyond the foreground layers. */
  count: number
  seed: number
  /** Reduction in opacity for distant images. */
  depthFade: number
  /** Maximum peripheral blur in CSS pixels. */
  blur: number
  /** Sideways camera travel in scene units. */
  parallax: number
  /** Forward camera movement when activated. */
  dolly: number
  /** Time constant of the camera easing in seconds. */
  response: number
  layers: DepthLayer[]
  covers: Study[]
}

export declare function mount(root: HTMLElement, options: Options): () => void
