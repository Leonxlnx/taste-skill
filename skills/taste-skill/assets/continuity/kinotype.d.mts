export interface KinotypeInks {
  /** Six-digit hex colors including the leading #. */
  ink?: string
  back?: string
  edge?: string
}

export interface KinotypeState {
  readonly progress: number
  readonly direction: 1 | -1
  readonly playing: boolean
  readonly reducedMotion: boolean
  /** False in forced colors and after teardown. */
  readonly active: boolean
}

export interface KinotypeOptions extends KinotypeInks {
  /** Initial position, clamped to 0–1. Starts paused. */
  progress?: number
  /** Milliseconds per pass. Defaults to 3800. */
  duration?: number
  /** Three to eight strips per stroke. Defaults to five. */
  bands?: number
  /** Use box only for a host with a definite height. */
  fit?: 'width' | 'box'
  /** Called synchronously on mount and on playback or preference changes. */
  onUpdate?: (state: KinotypeState) => void
}

export interface Kinotype {
  readonly state: KinotypeState
  play(direction?: 1 | -1): void
  reverse(): void
  pause(): void
  seek(progress: number): void
  setInks(inks: KinotypeInks): void
  destroy(): void
}

export function kinotype(host: HTMLElement, options?: KinotypeOptions): Kinotype | null
