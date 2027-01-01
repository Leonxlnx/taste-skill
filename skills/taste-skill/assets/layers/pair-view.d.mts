import type {PairOptions} from './paired.mjs'

type Focus=readonly [x:number,y:number]
export type PairViewOptions={
  focus?:Focus|((width:number,height:number)=>Focus)
  zoom?:number
  initial?:0|1
  maxError?:number
  signal?:AbortSignal
  onFallback?:(error:Error)=>void
}
export function mountPair(root:Element,measurements:PairOptions,options?:PairViewOptions):Promise<{
  select:(index:0|1)=>void
  dispose:()=>void
}>
