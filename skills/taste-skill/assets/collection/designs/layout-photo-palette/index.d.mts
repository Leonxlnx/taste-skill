import type { Options as Satin } from '../satin-current/index.mjs'

export interface Palette {
  /** Short title used on the shelf and in the palette viewer. */
  name: string
  image: string
  alt: string
  /** Five hex colors in display order. The first is typically the darkest. */
  colors: readonly string[]
  /** True when extra intermediate shades were needed in a low-variance photo. */
  tinted?: boolean
}

export interface Options {
  brand: string
  /** A newline sets an intentional line break. */
  heading: string
  intro: string
  upload: string
  shuffle: string
  library: string
  saved: string
  about: string
  instructions: readonly string[]
  labels: {
    primaryNav: string
    menu: string
    featured: string
    openPalette: string
    pause: string
    play: string
    close: string
    back: string
    previous: string
    next: string
    save: string
    remove: string
    saved: string
    noSaved: string
    noSavedHint: string
    browse: string
    localPhoto: string
    working: string
    drop: string
    sizeError: string
    formatError: string
    copyColor: string
    copyCss: string
    copied: string
    manualCopy: string
    tints: string
  }
  font: string
  ink: string
  muted: string
  rule: string
  action: string
  actionText: string
  focus: string
  /** Weight of the display heading from 300 to 900. */
  headingWeight: number
  /** Multiplier from 0.7 to 1.3. */
  headingScale: number
  maxFileMB: number
  /** Number of library images visible on the front shelf. */
  featuredCount: number
  /** The background belongs to the page. Hovering a sample temporarily replaces the dye colors. */
  ribbon: Omit<Satin, 'interactive'> & { background: string }
  photos: readonly Palette[]
  /** Invoked for library and locally sampled photographs. */
  onPalette?: (palette: Palette) => void
  /** Saved palettes live in the current instance until cleanup. */
  onSaved?: (palettes: readonly Palette[]) => void
}
export declare function mount(root: HTMLElement, options: Options): () => void
