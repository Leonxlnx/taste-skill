export type Region = readonly [left:number, top:number, right:number, bottom:number]
export type Position = readonly [number,number]
export interface Box {x:number; y:number; width:number; height:number}
export interface Framing<T> {
  prefer?: Position
  avoid?: readonly T[]
  padding?: number | readonly [top:number,right:number,bottom:number,left:number]
  gap?: number
}
export interface Placement {position:Position; css:string}
export declare function frameSubject(frame:Box, aspect:number, areas:readonly Region[],
  options?:Framing<Box>):Placement|null
export declare function protectSubject(image:HTMLImageElement, areas:readonly Region[],
  options?:Framing<Element>):{refresh:()=>Placement|null;destroy:()=>void}
