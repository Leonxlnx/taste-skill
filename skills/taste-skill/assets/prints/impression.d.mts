export interface Die {
  width: number;
  height: number;
  /** Coverage in row order, one byte per sample. 255 marks the pressed area. */
  coverage: Uint8Array | Uint8ClampedArray;
}
export interface ImpressionOptions {
  cut?: 'deboss' | 'emboss';
  /** Smoothing radius at print resolution. Integer from 1 to 24 pixels. */
  radius?: number;
  /** Light direction in degrees clockwise from the right. 230 is upper left. */
  light?: number;
  /** Relief strength, 0 to 1. */
  strength?: number;
  shade?: string;
  shine?: string;
}
export function impression(die: Die, options?: ImpressionOptions): {
  width: number; height: number; pixels: Uint8ClampedArray;
};
