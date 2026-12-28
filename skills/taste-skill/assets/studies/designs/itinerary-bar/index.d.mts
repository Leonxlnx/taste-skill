export interface Options {
  title: string
  headline: string
  intro: string
  submit: string
  clear: string
  single: string
  plural: string
  /** In order, destination, dates and party size. */
  labels: Array<{name: string, hint: string}>
  party: Array<{name: string, start: number, limit: number}>
  /** Region names form the shortcut tabs above the planner. */
  trips: Array<{name: string, region: string, route: string, src: string}>
  ground: string
  ink: string
  accent: string
  soft: string
  font: string
  duration: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
