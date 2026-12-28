export interface PictureBox { x: number; y: number; width: number; height: number }
export interface PictureWindow extends PictureBox {
  l: number; t: number; r: number; b: number; radius: number; angle: number
}
export interface ReframeOptions {
  lead?: string; duration?: number; stagger?: number; arc?: number; tilt?: number; layer?: number
}
export declare function pictureWindow(box: PictureBox, aspect: number,
  fit?: 'cover' | 'contain', position?: readonly [number, number], radius?: number): PictureWindow | null
export declare function betweenWindows(a: PictureWindow, b: PictureWindow,
  t: number, arc?: number, tilt?: number): PictureWindow
export declare function reframe(root: Element, options?: ReframeOptions): () => () => void
