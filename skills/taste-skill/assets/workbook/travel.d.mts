export interface Travel {
  before(): void
  after(): void
  cancel(): void
  dispose(): void
}
export function travel(root: Element, options?: { duration?: number }): Travel
