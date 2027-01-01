export interface Options {
  /** Each focal point is a percentage from the top left of its image. */
  background: { src: string; alt: string; x?: number; y?: number }
  primary: { src: string; alt: string; x?: number; y?: number }
  inset: { src: string; alt: string; x?: number; y?: number }
  paper?: string
  edgeColor?: string
  /** Top corner radius as a percentage of the component width. */
  radius?: number
  /** Entrance duration in milliseconds. Set to 0 for still images. */
  duration?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void;
