export interface Channel {
  title: string
  tone?: string
  photos: string[]
}
export interface Options {
  title: string
  channels: Channel[]
  close?: string
  duration?: number
  font?: string
  ground?: string
  ink?: string
  onSelect?: (channel: Channel,photoIndex: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
