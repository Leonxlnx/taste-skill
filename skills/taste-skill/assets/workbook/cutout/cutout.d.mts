export interface CutoutOptions {
  /** Download name for the SVG proof. Defaults to cutout.svg. */
  filename?: string
}

/** The returned function cancels motion, detaches listeners and revokes the download URL once. */
export function mount(root: HTMLElement, options?: CutoutOptions): () => void
