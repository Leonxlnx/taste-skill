export interface Options {
  labels: string[]
  label?: string
  start?: number
  compact?: boolean
  color?: string
  background?: string
  font?: string
  transition?: number
  onChange?: (index: number, label: string) => void
}
export interface Picker { (): void; select(index: number): void }
export declare function mount(root: HTMLElement, options: Options): Picker
