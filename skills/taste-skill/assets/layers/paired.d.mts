export interface PairOptions {
  base: readonly [width: number,height: number]
  second: readonly [width: number,height: number]
  points: readonly (readonly [x: number,y: number,x2: number,y2: number])[]
  limit?: number
}
export interface ImageProjection {
  width: string
  height: string
  transformOrigin: string
  transform: string
}
export interface Registration {
  /** Largest disagreement among the landmarks in base image pixels. */
  error: number
  errors: number[]
  frame(width: number,height: number,options?: {
    focus?: readonly [x: number,y: number]
    zoom?: number
  }): {base: ImageProjection,second: ImageProjection,error:number}
}
export function registerPair(options: PairOptions): Registration
