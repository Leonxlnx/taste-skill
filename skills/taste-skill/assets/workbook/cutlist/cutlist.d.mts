export interface CutlistOptions {
  /** Initial title, up to ten letters or digits. Defaults to SHIFT. */
  word?: string
  /** Defaults to the nearest language tag. German tags select German controls. */
  lang?: string
}

/** The returned function stops playback and removes the editor once. */
export function mount(root: HTMLElement, options?: CutlistOptions): () => void
