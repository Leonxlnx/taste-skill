import type { ReframeOptions } from './reframe.mjs'
export type Keep = readonly [number, number, number, number]
export interface PhotoSize { width: number; height: number; keep?: Keep | null }
export type View = 'spread' | 'strip' | 'single'
export interface FrameSettings { mode: View; active: number; seed: number; gap: number }
export interface FrameOptions extends Partial<FrameSettings> {
  motion?: false | Omit<ReframeOptions,'lead'>
  onchange?: (state: FrameSettings) => void
}
export interface Crop { fit: 'cover' | 'contain'; position: [number,number] }
export interface PhotoSlot extends Crop { x: number; y: number; width: number; height: number }
export interface Spread {
  readonly state: FrameSettings
  choose(settings: Partial<FrameSettings>): void
  refresh(): void
  destroy(): void
}
export declare function printCrop(ratio: number, frame: number, keep?: Keep | null): Crop
export declare function compose(width: number, height: number, photos: readonly PhotoSize[], settings?: Partial<FrameSettings>): PhotoSlot[] | null
export declare function spread(root: Element, options?: FrameOptions): Spread
