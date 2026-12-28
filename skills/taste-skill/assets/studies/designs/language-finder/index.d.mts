export interface Options {
  title: string
  locales: Array<{id: string, name: string, open: string, close: string, search: string, empty: string, next: string}>
  /** Use locale IDs as keys in each record. The illustration stays fixed as the language changes. */
  terms: Array<{src: string, [language: string]: string}>
  language?: string
  ground: string
  ink: string
  muted: string
  accent: string
  font: string
  duration: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
