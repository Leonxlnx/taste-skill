export interface Cap {
  /** Stable identifier used by shortcuts. Gap reserves empty space. Icon uses the global icon. */
  key: string
  /** A newline separates the shifted character and main legend. */
  label: string
  /** Width in standard key pitches. */
  units: number
  align: 'left' | 'center' | 'right'
  src?: string
  preserveColor?: boolean
}
export interface Command {
  label: string
  keys: string[]
  /** Condensed chord shown next to the command. */
  legend: string
}
export interface Options {
  alt: string
  background: string
  caseColor: string
  keyColor: string
  legendColor: string
  lamp: string
  accent: string
  font: string
  fontWeight: number
  /** Legend size multiplier. */
  keySize: number
  /** Gap between keys in pitches. */
  spacing: number
  radius: number
  depth: number
  glow: number
  /** Upper edge light falloff from 0 to 1. */
  fade: number
  zoom: number
  /** Number of standard pitches to show on a narrow device. */
  phoneKeys: number
  icon: string
  /** Initially highlighted command, starting at 0. */
  initial: number
  /** Transition duration in milliseconds. */
  duration: number
  /** Optional first-view key demonstration in ms. Zero by default. */
  entrance?: number
  interactive: boolean
  /** Enable direct selection on caps with an unambiguous binding. Defaults to true in interactive mode. */
  keyPress?: boolean
  /** One command per key. A multi-key shortcut falls back to the separate strip. */
  commandsOnKeys?: boolean
  /** Six-digit legend color on a lit command pad, defaulting to the stage color. */
  activeInk?: string
  shortcuts: Command[]
  rows: Cap[][]
  onSelect?: (shortcut: Command, index: number) => void
}

/** Dispatch shortcut:seek on root to synchronize external playback without firing onSelect.
 * In command pad mode use {index: null} for rests or {index, pressed} for key travel.
 */
export declare function mount(root: HTMLElement, options: Options): () => void

/** Normalized press depth of one key at progress 0–1. List modifiers first. */
export declare function pressDepth(progress:number, index?:number, count?:number):number
