export interface ReelOptions {
  /** Frame already present in the image. Defaults to zero. */
  current?: number;
  /** Called after a successful change. Update all labels together. */
  onframe?: (index: number) => void;
  /** The requested frame failed. The previous frame stays visible. */
  onerror?: (index: number) => void;
  /** Number of decoded images to keep, 1–24. Defaults to 7. */
  keep?: number;
  /** Prepare one neighbor after the user stops. Defaults to true. */
  warm?: boolean;
}
export function reel(image: HTMLImageElement, sources: readonly string[], options?: ReelOptions): {
  seek(index: number): void;
  destroy(): void;
};
