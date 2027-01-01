import type { Frame, Options as WipeOptions } from '../corner-wipe/index.mjs'

export interface Performance extends Frame {
  title: string
  time: string
  room: string
  note: string
}
export interface Day {
  name: string
  date: string
  /** In running order. Empty days are skipped. */
  shows: Performance[]
}
export interface Options {
  /** Use a newline for a deliberate break on the poster. */
  title: string
  category: string
  city: string
  dates: string
  introduction: string
  daysLabel: string
  programLabel: string
  nextLabel: string
  expandLabel: string
  frameLabel: string
  font: string
  displayFont: string
  tracking: number
  /** From 0.4 to 1 of the available headline width. */
  titleScale: number
  ink: string
  paper: string
  accent: string
  muted: string
  tab: string
  panel: string
  activePanel: string
  startDay: number
  startShow: number
  /** The resting position clamps progress to keep 50 to 92 percent of each dimension visible. */
  wipe: Pick<WipeOptions, 'colors' | 'corner' | 'duration' | 'stagger' | 'curve' | 'progress'>
  days: Day[]
  onSelect?: (performance: Performance, dayIndex: number, performanceIndex: number) => void
  onExpand?: (expanded: boolean, performance: Performance) => void
}
export declare function mount(root: HTMLElement, options: Options): () => void
