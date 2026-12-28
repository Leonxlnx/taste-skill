export type Mask = Pick<ImageData,'width'|'height'|'data'>
export type Settings={
  family?:string,weight?:number,tracking?:number,steps?:number,reach?:number,
  resolution?:number,spacing?:number
}
export type Outlines = {paths:string[],offsets:number[],width:number,height:number,pad:number}
export type Plate = Omit<Outlines,'paths'> & {paths:Path2D[]}
export type Style = 'bank'|'press'|'wake'|'hinge'|'column'|'trail'|'twist'
export type Pose = {
  style?:Style,face?:string,side?:string,line?:string,turn?:number,phase?:number,
  pressure?:(level:number)=>number,depth?:number,margin?:number,lineWeight?:number,
  width?:number,height?:number
}
export const styles:readonly Style[]
export function field(mask:Mask): Float32Array
export function lines(mask:Mask,offsets:number[]): Float32Array[][]
export function lettering(word:string,options?:Settings): Outlines
export function plate(set:string|Outlines,options?:Settings):Plate
export function paint(ctx:CanvasRenderingContext2D,art:Plate,options?:Pose&{x?:number,y?:number}):void
export function printSVG(set:Outlines,options?:Pose):string
