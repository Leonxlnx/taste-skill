export interface ChromatypeOptions {
  folded?: boolean
  /** Six-digit hex, including the leading #. */
  ink?: string
  accent?: string
  /** Zero-based. Defaults to the last run. Use -1 for a single color. */
  accentLine?: number
  /** Called once on mount and at each destination change. */
  onChange?: (folded: boolean) => void
}

export interface Chromatype {
  setFolded(folded: boolean, instant?: boolean): void
  destroy(): void
}

export function chromatype(button: HTMLButtonElement, options?: ChromatypeOptions): Chromatype | null
