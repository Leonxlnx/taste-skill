export type TakeFrame = {
  time: number
  playing: boolean
  audible: boolean
  take: string
}

type Takes = Record<string, AudioBuffer>

export declare class TakeTransport {
  constructor(options: {
    duration: number
    take: string
    makeTakes(context: AudioContext): Takes | Promise<Takes>
    onFrame(frame: TakeFrame): void
  })
  readonly duration: number
  readonly time: number
  readonly playing: boolean
  readonly audible: boolean
  readonly take: string
  draw(): void
  play(): void
  pause(): void
  stop(): void
  seek(seconds: number): void
  select(take: string): void
  setSound(enabled: boolean): Promise<void>
  dispose(): Promise<void>
}
