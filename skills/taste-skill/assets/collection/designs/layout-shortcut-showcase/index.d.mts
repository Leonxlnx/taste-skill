import type { Options as Matrix, Tool } from '../lit-matrix/index.mjs'
import type { Options as Keyboard, Command } from '../key-light/index.mjs'

/** One shared record supplies an icon, a command and the feature copy. */
export interface Action extends Tool {
  /** A darker enamel color behind the relief at center. */
  face: string
  shortcut: Pick<Command, 'keys' | 'legend'>
  title: string
  description: string
}

export interface Collection {
  label: string
  /** The first item anchors the icon field and carries the opening headline. */
  actions: Action[]
}

export interface Options {
  brand: string
  logo: string
  navigation: string
  keyboardLabel: string
  symbolsLabel: string
  eyebrow: string
  font: string
  headingWeight: number
  headingScale: number
  tracking: number
  paper: string
  ink: string
  muted: string
  rule: string
  brandLight: string
  brandShade: string
  start: number
  collections: Collection[]
  matrix: Omit<Matrix, 'center' | 'items' | 'background' | 'interactive' | 'onSelect'>
  keyboard: Omit<Keyboard, 'icon' | 'shortcuts' | 'background' | 'initial' | 'interactive' | 'onSelect'>
  onCollection?: (collection: Collection, index: number) => void
  onAction?: (action: Action, collection: Collection) => void
  onView?: (view: 'matrix' | 'keyboard') => void
}
export declare function mount(root: HTMLElement, options: Options): () => void
