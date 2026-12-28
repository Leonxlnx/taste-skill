export interface Direction { longitude?:number; latitude?:number }
export interface View extends Direction { sun?:readonly [number,number,number]; ambient?:number; exposure?:number }
export interface Field { width:number; height:number; data:Uint8Array }
export function locate(longitude:number, latitude:number, view?:Direction):{ x:number; y:number; depth:number };
export function identify(u:number, v:number, view?:Direction):{ longitude:number; latitude:number }|undefined;
export function normals(grid:{width:number;height:number;samples:ArrayLike<number>;radius:number;step?:number;offset?:number}):Field;
export function globe(canvas:HTMLCanvasElement,image:HTMLImageElement|ImageBitmap|HTMLCanvasElement,
  options?:{field?:Field;cpu?:boolean}):{
  readonly backend:'webgl2'|'canvas';
  draw(view?:View,pixels?:number):boolean;
  destroy():void;
};
