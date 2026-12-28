export interface Options {
  title: string
  action: string
  close: string
  /** Dimensions in cm. Top and bottom locate the object's edges as percentages of the photo. */
  items: { src: string; name: string; country: string; period: string; note: string; height: number; width: number; depth: number; top: number; bottom: number }[]
  duration: number
  paper: string
  ink: string
  accent: string
  stage: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
