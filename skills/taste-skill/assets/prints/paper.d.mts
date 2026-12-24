export type Form = 'arc' | 'sleeve' | 'pleat' | 'wave' | 'turn' | 'spiral' | 'loop';
/** A custom curve returns the tangent of the spine in radians. */
export type Spine = (position:number, phase:number) => number;
export const forms: readonly Form[];
export interface Geometry {
  width:number;
  height:number;
  x?:number;
  y?:number;
  form?:Form | Spine;
  /** 0 is flat. 1 uses the full curvature. */
  amount?:number;
  /** Phase of a wave, or position of a turning page. */
  phase?:number;
  /** Number of pleat panels (2–48). */
  folds?:number;
  /** Turn around the vertical axis, in degrees. */
  turn?:number;
  /** Elevation in degrees, between -89 and 89. */
  tilt?:number;
  /** Rotation in the plane of the screen, in degrees. */
  bank?:number;
  /** Number of strips, 8–512. Pleat uses folds instead. */
  facets?:number;
  /** A point on the spine to hold at x,y. Default centers the visible bounds. */
  anchor?:number;
  light?:boolean;
}
export interface Projection {
  x:number;
  y:number;
  c:number;
  s:number;
  span:number;
  bounds:{left:number;top:number;right:number;bottom:number};
  facets: Array<{i:number;x:number;y:number;z:number;dx:number;dy:number;dz:number;theta:number;front:boolean;shadow?:number;softness?:number}>;
  point(u:number,v:number):{x:number;y:number;z:number;front:boolean};
  pick(x:number,y:number):{u:number;v:number;front:boolean}|null;
}
export type Print = HTMLImageElement | HTMLCanvasElement | OffscreenCanvas | ImageBitmap;
export interface PaperOptions extends Partial<Geometry> {
  back?:Print;
  /** Render just one side for layering live content inside a loop. */
  side?:'front'|'back';
  /** Changes the ink origin by this fraction of one full print. */
  offset?:number;
  /** From 0 to 1. */
  shade?:number;
  /** From 0 to 1. */
  gloss?:number;
  edge?:string;
}
export function sheetGeometry(options:Geometry):Projection;
export function paper(ctx:CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D,front:Print,options?:PaperOptions):Projection;
export function fitSheet(width:number,height:number,geometry:Geometry,padding?:number): {
  width:number;height:number;x:number;y:number;
};
