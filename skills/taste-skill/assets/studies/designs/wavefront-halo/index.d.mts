export interface Options {
  title?: string
  label?: string
  play?: string
  pause?: string
  font?: string
  captionFont?: string
  /** Hex colors in #rgb or #rrggbb notation. */
  paper?: string
  ink?: string
  shortWave?: string
  longWave?: string
  /** Ring size as a fraction of the smaller dimension. */
  radius?: number
  /** Thickness of the refracted bands. */
  width?: number
  depth?: number
  intensity?: number
  speed?: number
  /** Initial frame time in seconds. */
  phase?: number
  autoplay?: boolean
  showControl?: boolean
  onPlayback?: (playing: boolean) => void
}
export function mount(root: HTMLElement, options?: Options): () => void
