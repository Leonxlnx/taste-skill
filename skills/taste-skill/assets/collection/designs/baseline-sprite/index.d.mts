export interface Options {
  /** A single image or a horizontal strip of equal-width frames. */
  image: string
  alt: string
  /** Optional background. With this image the sprite scales with the picture. */
  sceneImage?: string
  /** Row in the source image at which the feet touch. This stays on baseline. */
  sceneLine?: number
  /** Point in the landscape that survives a portrait crop, from left (0) to right (1). */
  sceneX?: number
  above: string
  below: string
  line: string
  lineWidth: number
  /** Line height relative to the parent. */
  baseline: number
  position: number
  /** Sprite width as a fraction of the parent width. */
  size: number
  /** Relative position of the point in the image that touches the line. */
  foot: number
  pixels: number
  frames: number
  frameRate: number
  /** Maximum height of each jump, in frame heights. Set to 0 for level travel. */
  hopHeight?: number
  flip: boolean
  /** Widths per second. A negative value reverses travel, zero parks it. */
  speed: number
}

/** Dispatch sprite:step on the mount point when speed and frameRate are both zero. */
export interface SpriteStep {
  /** Zero-based index of a frame in the strip. */
  frame?: number
  /** Horizontal position of the centre, as a fraction of container width. */
  position?: number
  /** Vertical offset above the resting point, measured in sprite heights. */
  lift?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
