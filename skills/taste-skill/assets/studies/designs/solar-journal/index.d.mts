export interface Options {
  name: string
  scenes: import('../interval-stories/index.mjs').Options
  object: import('../feature-focus/index.mjs').Options
  title: import('../wavefront-halo/index.mjs').Options
  sequence: import('../cutaway-scroll/index.mjs').Options
  onChange?: (chapter: number) => void
}
export function mount(root: HTMLElement, options: Options): () => void
