// One drawing style for a page: three stroke weights by role, one light (upper left), three tones a material,
// every colour derived from the page palette. Every generator in this folder draws through it.
import {mix,luminance,random} from '../common.js';

export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const r1=n=>Math.round(n*10)/10;
export {random,mix,luminance};

export function style(palette){
  const bg=palette.bg, ink=palette.ink, accent=palette.accent;
  const night=luminance(bg)<.18;
  const shade=night?mix(bg,'#000000',.55):mix(ink,'#000000',.2);   // what a dark tone moves toward
  const lift=night?mix(ink,'#ffffff',.3):'#ffffff';               // what a light tone moves toward
  const tones=(c,spread=1)=>({light:mix(c,lift,.38*spread),base:c,dark:mix(c,shade,.3*spread),deep:mix(c,shade,.52*spread)});
  const neutral=mix(bg,ink,night?.34:.2);
  return {
    bg,ink,accent,night,shade,lift,
    muted:palette.muted??mix(ink,bg,.45),
    line:night?mix(ink,bg,.12):ink,
    quiet:mix(ink,bg,.62),                     // secondary lines and small labels
    faint:mix(ink,bg,.84),                     // hatching, guides, water lines
    paper:mix(bg,lift,night?.08:.5),
    body:tones(neutral),                       // the default material
    pale:tones(mix(bg,ink,night?.16:.07),.8),  // paper, walls, plaster
    hue:tones(accent),                         // the one coloured material
    glass:tones(mix(mix(bg,ink,night?.3:.12),accent,.18),.9),
    cast:mix(bg,shade,night?.5:.16),           // the flat cast shadow
    w:{outline:1.8,part:1.1,hatch:.7},         // the three weights: silhouette, parts, hatching and guides
    tones,
    font:'font-family="inherit"',
  };
}

// one sun for a drawing: o.sun, the direction the light comes from on the page in degrees (0 from the top, 90 from
// the right, 270 from the left; default 300, the upper left), o['sun-height'] its height above the horizon (5 to 80,
// default 32). Every lit face, shade face and cast shadow reads it. One clear shade step (0.34 toward the shade): a face turned from the sun and a
// shadow on the ground are the same tone moved toward the shade by `step` (no second shade, no gradient).
export function sun(o={}){
  const az=((Number(o.sun??300)%360)+360)%360*Math.PI/180, el=Math.max(5,Math.min(80,Number(o['sun-height']??o.sunHeight??32)))*Math.PI/180;
  const dx=Math.sin(az), dy=-Math.cos(az);                     // where the sun is, on the page (y down)
  return {dx,dy,el,from:dx<=0?'left':'right',len:Math.max(.35,Math.min(3,1/Math.tan(el))),low:el<22*Math.PI/180,step:.34};
}
export const shadeStep=(st,c,k=.2)=>mix(c,st.shade,k);

// the wrapper every drawing leaves in: a name for what it shows, the kind and the one style
export function wrap({kind,preset,title,w,h,body,st,desc,attrs=''}){
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}" data-draw="${kind}" data-draw-preset="${preset}" data-draw-weights="${Object.values(st.w).join(' ')}" fill="none"${attrs} stroke-linecap="round" stroke-linejoin="round"><title>${esc(title)}</title>${desc?`<desc>${esc(desc)}</desc>`:''}${body}</svg>`;
}

// a closed polygon with every corner rounded by up to `radius` (per point: [x,y,radius?])
export function rounded(points,radius=0){
  const n=points.length; let d='';
  for(let i=0;i<n;i++){
    const p=points[i], a=points[(i+n-1)%n], b=points[(i+1)%n], rad=p[2]??radius;
    const la=Math.hypot(a[0]-p[0],a[1]-p[1]), lb=Math.hypot(b[0]-p[0],b[1]-p[1]);
    const ra=Math.min(rad,la/2), rb=Math.min(rad,lb/2);
    if(rad<=0||!la||!lb){d+=(i?'L':'M')+r1(p[0])+' '+r1(p[1]);continue;}
    const s=[p[0]+(a[0]-p[0])*ra/la,p[1]+(a[1]-p[1])*ra/la], e=[p[0]+(b[0]-p[0])*rb/lb,p[1]+(b[1]-p[1])*rb/lb];
    d+=(i?'L':'M')+r1(s[0])+' '+r1(s[1])+'Q'+r1(p[0])+' '+r1(p[1])+' '+r1(e[0])+' '+r1(e[1]);
  }
  return d+'Z';
}

// a smooth open curve through points (Catmull-Rom to cubic), for rivers, coasts, routes, ridges
export function smooth(points,closed=false,tension=.5){
  const n=points.length; if(n<2)return '';
  const at=i=>closed?points[(i+n)%n]:points[Math.max(0,Math.min(n-1,i))];
  let d='M'+r1(points[0][0])+' '+r1(points[0][1]);
  for(let i=0;i<(closed?n:n-1);i++){
    const p0=at(i-1),p1=at(i),p2=at(i+1),p3=at(i+2), k=tension/3;
    d+='C'+r1(p1[0]+(p2[0]-p0[0])*k)+' '+r1(p1[1]+(p2[1]-p0[1])*k)+' '+r1(p2[0]-(p3[0]-p1[0])*k)+' '+r1(p2[1]-(p3[1]-p1[1])*k)+' '+r1(p2[0])+' '+r1(p2[1]);
  }
  return d+(closed?'Z':'');
}
// points along that same curve, for offsets and tapered strokes
export function sample(points,per=12,closed=false,tension=.5){
  const n=points.length, out=[]; const at=i=>closed?points[(i+n)%n]:points[Math.max(0,Math.min(n-1,i))];
  for(let i=0;i<(closed?n:n-1);i++){
    const p0=at(i-1),p1=at(i),p2=at(i+1),p3=at(i+2), k=tension/3;
    const c1=[p1[0]+(p2[0]-p0[0])*k,p1[1]+(p2[1]-p0[1])*k], c2=[p2[0]-(p3[0]-p1[0])*k,p2[1]-(p3[1]-p1[1])*k];
    for(let s=0;s<per;s++){const t=s/per,u=1-t;
      out.push([u*u*u*p1[0]+3*u*u*t*c1[0]+3*u*t*t*c2[0]+t*t*t*p2[0],u*u*u*p1[1]+3*u*u*t*c1[1]+3*u*t*t*c2[1]+t*t*t*p2[1]]);}
  }
  if(!closed)out.push(points[n-1]);
  return out;
}
export const text=(x,y,s,{size=12,fill,anchor='start',weight=400,st,spacing,rotate,italic}={})=>
  `<text x="${r1(x)}" y="${r1(y)}" ${st.font} font-size="${size}" font-weight="${weight}"${italic?' font-style="italic"':''} fill="${fill??st.ink}" stroke="none" text-anchor="${anchor}"${spacing?` letter-spacing="${spacing}"`:''}${rotate?` transform="rotate(${rotate} ${r1(x)} ${r1(y)})"`:''}>${esc(s)}</text>`;
