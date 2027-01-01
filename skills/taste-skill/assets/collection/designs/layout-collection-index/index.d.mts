import type { Options as ArchiveConfig } from '../print-cylinder/index.mjs'
import type { Options as FruitConfig } from '../print-wheels/index.mjs'
import type { Options as SpacesConfig } from '../poster-plane/index.mjs'
import type { Options as WeavingConfig } from '../photo-helix/index.mjs'
import type { Options as ParksConfig } from '../print-spread/index.mjs'
import type { Options as SeaConfig } from '../gallery-cove/index.mjs'

export interface Scene {
  label: string
  paper: string
  ink: string
  binding: 'Archive' | 'Fruit' | 'Spaces' | 'Weaving' | 'Parks' | 'Sea'
}
export interface Options {
  label: string
  font: string
  weight: number
  scale: number
  tracking: number
  /** Guide ticks per line. Set to zero to hide. */
  steps: number
  start: number
  scenes: Scene[]
  Archive: ArchiveConfig
  Fruit: FruitConfig
  Spaces: SpacesConfig
  Weaving: WeavingConfig
  Parks: ParksConfig
  Sea: SeaConfig
  onSelect?: (scene: Scene, index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
