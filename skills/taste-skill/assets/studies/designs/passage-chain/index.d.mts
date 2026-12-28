export interface Options {
  heading: string
  paper?: string
  ink?: string
  distance?: number
  steps: {
    image: string
    title: string
    /** Source-relative aperture, including optional height of the arch in image units. */
    opening?: { left: number; top: number; width: number; height: number; radius?: number; half?: boolean }
  }[]
}
export declare function mount(root: HTMLElement, options: Options): () => void
