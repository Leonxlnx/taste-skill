#!/usr/bin/env node
/*
  node mount.mjs NAME PHOTO ART CORNERS...    prints CSS
  node mount.mjs hall 800x500 360x540 92,41,231,69,223,399,98,422

  Fit your own artwork to a blank panel in a photo you may use. Label proposals.
  Measure the uncropped image. Enter its size, the size of the artwork,
  then four x,y pairs in image pixels from top left clockwise. Repeat
  CORNERS for up to 32 convex faces. Keep the same crop in every source.

  <div data-ts-mount="hall">
    <img src="room.jpg" width="800" height="500" alt="The hall">
    <div data-face="1" inert aria-hidden="true">...</div>
  </div>

  Give each inert overlay a number from 1. Fill it at ART size. Animate
  inside it. Try mix-blend-mode:multiply on pale stock. Keep readable text
  and controls outside. Check the edges, shadows and sightlines on a phone.
  With no perspective support, the default is the plain photo. For lettering
  inside a sign, use node mount.mjs --inset NAME PHOTO ART CORNERS...
  to enable a 2D inset when the face is near enough to a parallelogram.
  Keep the default for print that needs to meet a seam or align to an edge.
*/
import './lib/help.mjs';
import { pathToFileURL } from 'node:url';

const error = () => { throw Error('Use mount.mjs --help. Check sizes, bounds and clockwise corners.'); };
function size(s) {
  if(typeof s!=='string'||!/^[1-9]\d{0,4}x[1-9]\d{0,4}$/.test(s))error();
  return s.split('x').map(Number);
}

// A perspective map has a denominator linear in (x,y). Its value at A is 1.
// Resolve the AC diagonal along CB and CD to get the values at B and D.
const sub=([x,y],[a,b])=>[x-a,y-b];
const cross=([x,y],[a,b])=>x*b-y*a;
export function matrix(photo,art,points){
  const [w,h]=size(photo),[width,height]=size(art);
  if(typeof points!=='string'||points.length>87)error();
  const fields=points.split(',');
  if(fields.length!==8||fields.some((s,i)=>!/^\d{1,5}(?:\.\d{1,4})?$/.test(s)||Number(s)>(i%2?h:w)))error();
  const p=[0,2,4,6].map(i=>[Number(fields[i]),Number(fields[i+1])]);
  // Reject folded corners and nearly edge-on projections before dividing.
  const weights=p.map((o,i)=>cross(sub(p[(i+1)%4],o),sub(p[(i+3)%4],o)));
  if(Math.min(...weights)<Math.max(.5,Math.max(...weights)/60))error();
  const [a,b,c,d]=p;
  const u=sub(b,c),v=sub(d,c),diagonal=sub(a,c);
  const B=cross(diagonal,v)/cross(u,v), D=cross(u,diagonal)/cross(u,v);
  const col=([x,y],k,n)=>[(k*x-a[0])/n,(k*y-a[1])/n,0,(k-1)/n];
  return [...col(b,B,width),...col(d,D,height),0,0,1,0,...a,0,1];
}

// For inset lettering on WebViews that flatten 3D. A 2D transform cannot
// trace four oblique edges. Use the mean direction of each pair of edges
// and shrink the half axes until all four corners lie inside the quad.
function insetTransform(points,width,height) {
  const values=points.split(',').map(Number);
  const corners=[0,2,4,6].map(k=>values.slice(k,k+2));
  const [a,b,c,d]=corners;
  const centre=[0,1].map(k=>(a[k]+b[k]+c[k]+d[k])/4);
  const u=[0,1].map(k=>(b[k]-a[k]+c[k]-d[k])/4);
  const v=[0,1].map(k=>(d[k]-a[k]+c[k]-b[k])/4);
  // A corner is centre ± x*u ± y*v. Each edge bounds A*x + B*y.
  const bounds=corners.map((p,i)=>{
    const edge=sub(corners[(i+1)%4],p);
    return [Math.abs(cross(edge,u)), Math.abs(cross(edge,v)), cross(edge,sub(centre,p))];
  });
  bounds.push([1,0,1],[0,1,1]);
  // The maximum area is either at a vertex or tangent to a single edge.
  let x=0,y=0;
  function fit(m,n) {
    if(!(m>0&&n>0&&m*n>x*y))return;
    if(bounds.some(([A,B,C])=>A*m+B*n>C*(1+1e-10)))return;
    x=m;y=n;
  }
  for(const [A,B,C] of bounds) {
    if(A&&B)fit(C/(2*A),C/(2*B));
    for(const [F,G,H] of bounds) {
      const det=A*G-B*F;
      if(det)fit((C*G-B*H)/det,(A*H-C*F)/det);
    }
  }
  // Strong foreshortening makes a flat substitute misleading.
  if(Math.min(x,y)<.7)return null;
  const dx=u.map(k=>k*x*.998),dy=v.map(k=>k*y*.998);
  return [...dx.map(k=>2*k/width),...dy.map(k=>2*k/height),
    ...centre.map((k,i)=>k-dx[i]-dy[i])].map(k=>Number(k.toFixed(12)));
}

export function mount(name,photo,art,...corners){
  return build(false,name,photo,art,corners);
}
export function mountInset(name,photo,art,...corners){
  return build(true,name,photo,art,corners);
}
function build(inset,name,photo,art,corners){
  if(typeof name!=='string'||!/^[a-z][a-z0-9-]{0,30}$/.test(name)||!corners.length||corners.length>32)error();
  const [w]=size(photo),[width,height]=size(art);
  const root='[data-ts-mount="'+name+'"]',face=root+' > [data-face';
  // tan(atan2(a,b)) gives the width ratio without CSS division of two lengths.
  const fallback=[];
  const lines=corners.map((row,i)=>{
    const m=matrix(photo,art,row);
    const flat=inset&&insetTransform(row,width,height);
    if(flat)fallback.push('  '+face+'="'+(i+1)+'"] { display:block; transform:scale(tan(atan2(100cqw,'+w+'px))) matrix('+flat+'); }');
    // Let CSS scale the perspective length at high zoom. A fixed inverse
    // length in m14 and m24 drifts when an ancestor sets zoom in Firefox.
    m[2]=-600*m[3]; m[6]=-600*m[7];
    m[3]=m[7]=0;
    return '  '+face+'="'+(i+1)+'"] { display:block; transform:scale(tan(atan2(100cqw,'+w+'px))) perspective(600px) matrix3d('+m.map(n=>Number(n.toFixed(12)))+'); }';
  });
  return [
    root+' { display:block; width:100%; position:relative; isolation:isolate; overflow:hidden; overflow:clip; container-type:inline-size; padding:0; }',
    root+' > img { display:block; width:100%; height:auto; margin:0; }',
    face+'] { display:none; position:absolute; inset:0 auto auto 0; box-sizing:border-box; margin:0; width:'+width+'px; height:'+height+'px; max-width:none; transform-origin:0 0; pointer-events:none; overflow:hidden; }',
    ...(fallback.length?['@supports (container-type:inline-size) and (transform:scale(tan(atan2(100cqw,1px)))) {',...fallback,'}']:[]),
    // Some WebKit ports parse 3D matrices but flatten them when painting.
    '@media (-webkit-transform-3d) {',
    '@supports (container-type:inline-size) and (transform:scale(tan(atan2(100cqw,1px)))) {',
    ...lines,'}','}'
  ].join('\n');
}

if(import.meta.main??(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)){
  try{
    const args=process.argv.slice(2);
    console.log(args[0]==='--inset'?mountInset(...args.slice(1)):mount(...args));
  }
  catch(e){console.error(e.message);process.exitCode=1}
}
