import type { Options as Reel } from '../spiral-reel/index.mjs'
import type { Options as Wall, ImageItem } from '../curved-wall/index.mjs'
export interface Options {
  label?: string
  duration?: number
  start?: 0 | 1
  nextLabel?: string
  playLabel?: string
  pauseLabel?: string
  onChange?: (scene: 0 | 1) => void
  items: ImageItem[]
  reel: Omit<Reel, 'items' | 'onPlayback'>
  wall: Omit<Wall, 'items' | 'onBack'>
}
export declare function mount(root: HTMLElement, options: Options): () => void
