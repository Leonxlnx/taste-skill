export type Layout = 'block'|'seats'|'spiral'|'rings'|'rows'
export type Mark = 'ticket'|'page'|'loop'|'arc'|'stem'|'shuttle'|'splice'|'reel'
export type Item = {id:string, name:string, by:readonly string[]}
export type Data = {title:string, all:string, axes:readonly string[], items:readonly Item[]}
export type Settings = {layout?:Layout, mark?:Mark, axis?:number, seed?:number}
export type Point = {id:string, x:number, y:number, angle:number, pose:string}
export type Plan = {
  width:number, height:number, path:string,
  groups:{label:string, count:number, points:Point[]}[]
}
export type Motion = {refresh:(duration?:number)=>void, stop:()=>void, destroy:()=>void}
export const layouts:readonly Layout[]
export const marks:Readonly<Record<Mark,string>>
export function inspect<T extends Data>(data:T):T
export function plan(data:Data,options?:Settings):Plan
export function motion(root:HTMLElement):Motion
export function foreground(points:Point[],id?:string):Point[]
