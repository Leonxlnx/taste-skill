import type { ImageItem } from '../cylinder-gallery/index.mjs'
import type { Options as Scene0 } from '../cylinder-gallery/index.mjs'
import type { Options as Scene1 } from '../double-orbit/index.mjs'
import type { Options as Scene2 } from '../print-grid/index.mjs'
import type { Options as Scene3 } from '../film-drum/index.mjs'
import type { Options as Scene4 } from '../depth-field/index.mjs'
import type { Options as Scene5 } from '../inset-reveal/index.mjs'
import type { Options as Scene6 } from '../pointer-trail/index.mjs'

export interface Options {
  items: ImageItem[]
  labels?: string[]
  label?: string
  font?: string
  color?: string
  background?: string
  start?: number
  autoplay?: boolean
  settings?: [Partial<Scene0>?, Partial<Scene1>?, Partial<Scene2>?, Partial<Scene3>?, Partial<Scene4>?, Partial<Scene5>?, Partial<Scene6>?]
  onChange?: (index: number,label: string) => void
}
export declare function mount(root: HTMLElement, options: Options): () => void
