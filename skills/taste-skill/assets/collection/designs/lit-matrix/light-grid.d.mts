export declare function lightGrid(grid: HTMLElement, options?: {selector?: string; duration?: number; spread?: number}): {
  pulse(target: HTMLElement): void
  clear(): void
  destroy(): void
}
