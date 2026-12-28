export interface Options {
  description: string
  coverTitle: string
  series: string
  cover: string
  /** One panoramic photograph divided across the two outer panels. */
  panorama: string
  panoramaTitle: string
  panoramaBy: string
  /** The centre print exposed at full extension. */
  inside: string
  insideTitle: string
  insideBy: string
  duration: number
  paper: string
  ink: string
  stage: string
  band: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
