export type BendOptions = {
  shape?: 'pleat' | 'arc' | 'wave' | 'roll';
  angle?: number;
  axis?: 'x' | 'y';
  anchor?: number;
};
export type Pose = {
  /** Radians along the active axis. */
  turn: number;
  shift: number;
  depth: number;
  light: number;
  transform: string;
};
export function hinges(spans: ReadonlyArray<readonly [start:number,size:number]>, options?: BendOptions): {
  count:number;
  frame(amount:number,focus?:number):Pose[];
};
export function bend(host: HTMLElement, options?: BendOptions): {
  readonly count:number;
  seek(amount:number,focus?:number):void;
  refresh():void;
  destroy():void;
};
