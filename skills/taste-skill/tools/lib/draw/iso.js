// An axonometric stage: one projection (30 degree isometric) and one light (upper left) for every part.
// x runs to the lower right, y to the lower left, z up. The top of a solid takes the light tone, the left face (toward
// the light) the base, the right face the dark; one flat shadow crosses the ground to the right.
import {r1} from './style.js';
const C=Math.cos(Math.PI/6), S=.5;
export const P=(x,y,z=0)=>[(x-y)*C,(x+y)*S-z];

export function stage(st){
  const items=[], bounds=[];
  const push=(pts,o)=>{items.push({pts,...o});bounds.push(...pts.filter(p=>typeof p[0]==='number'));};
  const api={
    // a flat polygon from 3D points
    poly(pts3,fill,o={}){push(pts3.map(p=>P(...p)),{fill,stroke:o.stroke===undefined?st.line:o.stroke,w:o.w??st.w.part,close:o.close!==false,dash:o.dash,op:o.op});return api;},
    line(pts3,o={}){push(pts3.map(p=>P(...p)),{fill:'none',stroke:o.stroke??st.line,w:o.w??st.w.hatch,close:false,dash:o.dash});return api;},
    // the cast shadow of a footprint (x,y,w,d) of height h
    shadow(x,y,w,d,h,k=.55){
      const o=h*k, a=[[x,y],[x+w,y],[x+w,y+d],[x,y+d]], b=a.map(([px,py])=>[px+o,py-o]);
      const hull=convex([...a,...b].map(([px,py])=>P(px,py,0)));
      items.push({pts:hull,fill:st.cast,stroke:'none',w:0,close:true});bounds.push(...hull);return api;
    },
    // a box: mat is {light,base,dark}; faces: which to draw; o.open leaves the top out
    box(x,y,z,w,d,h,mat,o={}){
      const e=o.edge===undefined?st.line:o.edge, ew=o.w??st.w.part;
      if(o.left!==false)api.poly([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],o.leftFill??mat.base,{stroke:e,w:ew});
      if(o.right!==false)api.poly([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],o.rightFill??mat.dark,{stroke:e,w:ew});
      if(o.top!==false)api.poly([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],o.topFill??mat.light,{stroke:e,w:ew});
      if(o.outline!==false)api.poly([[x,y+d,z],[x+w,y+d,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h],[x,y+d,z+h]],'none',{stroke:st.line,w:st.w.outline});
      return api;
    },
    // a rectangle on a box face, in fractions of the face (u along, v up): windows, doors, drawers, screens, labels
    onLeft(b,u0,v0,u1,v1,fill,o={}){const [x,y,z,w,d,h]=b;return api.poly([[x+w*u0,y+d,z+h*v0],[x+w*u1,y+d,z+h*v0],[x+w*u1,y+d,z+h*v1],[x+w*u0,y+d,z+h*v1]],fill,{w:st.w.hatch,...o});},
    onRight(b,u0,v0,u1,v1,fill,o={}){const [x,y,z,w,d,h]=b;return api.poly([[x+w,y+d*(1-u0),z+h*v0],[x+w,y+d*(1-u1),z+h*v0],[x+w,y+d*(1-u1),z+h*v1],[x+w,y+d*(1-u0),z+h*v1]],fill,{w:st.w.hatch,...o});},
    onTop(b,u0,v0,u1,v1,fill,o={}){const [x,y,z,w,d,h]=b;return api.poly([[x+w*u0,y+d*v0,z+h],[x+w*u1,y+d*v0,z+h],[x+w*u1,y+d*v1,z+h],[x+w*u0,y+d*v1,z+h]],fill,{w:st.w.hatch,...o});},
    // an upright cylinder: bands of dark, base and light run down the form
    cyl(cx,cy,z,r,h,mat,o={}){
      const [bx,by]=P(cx,cy,z), [tx,ty]=P(cx,cy,z+h), rx=r*C*Math.SQRT2, ry=r*S*Math.SQRT2;
      const body=[[tx-rx,ty],['A',rx,ry,0,0,0,tx+rx,ty],[bx+rx,by],['A',rx,ry,0,0,1,bx-rx,by]];
      items.push({pts:body,fill:mat.base,stroke:'none',w:0,close:true});
      // light band on the left third, dark band on the right third, both following the form
      const band=(a,b2,fill)=>items.push({pts:[[tx+rx*a,ty+ry*Math.sqrt(1-a*a)],[tx+rx*b2,ty+ry*Math.sqrt(1-b2*b2)],[bx+rx*b2,by+ry*Math.sqrt(1-b2*b2)],[bx+rx*a,by+ry*Math.sqrt(1-a*a)]],fill,stroke:'none',w:0,close:true});
      band(-.82,-.5,mat.light); band(.38,1,mat.dark);
      items.push({pts:body,fill:'none',stroke:st.line,w:st.w.outline,close:true});
      if(o.top!==false)items.push({pts:[[tx-rx,ty],['A',rx,ry,0,1,0,tx+rx,ty],['A',rx,ry,0,1,0,tx-rx,ty]],fill:o.topFill??mat.light,stroke:st.line,w:st.w.part,close:true});
      bounds.push([tx-rx,ty-ry],[tx+rx,ty-ry],[bx-rx,by+ry],[bx+rx,by+ry]);return api;
    },
    disc(cx,cy,z,r,fill,o={}){const [tx,ty]=P(cx,cy,z), rx=r*C*Math.SQRT2, ry=r*S*Math.SQRT2;
      items.push({pts:[[tx-rx,ty],['A',rx,ry,0,1,0,tx+rx,ty],['A',rx,ry,0,1,0,tx-rx,ty]],fill,stroke:o.stroke===undefined?st.line:o.stroke,w:o.w??st.w.hatch,close:true});bounds.push([tx-rx,ty-ry],[tx+rx,ty+ry]);return api;},
    discShadow(cx,cy,r,h,k=.55){const o=h*k;const [ax,ay]=P(cx,cy,0),[bx2,by2]=P(cx+o,cy-o,0), rx=r*C*Math.SQRT2, ry=r*S*Math.SQRT2;
      items.push({pts:[[ax,ay-ry],[bx2,by2-ry],['A',rx,ry,0,0,1,bx2,by2+ry],[ax,ay+ry],['A',rx,ry,0,0,1,ax,ay-ry]],fill:st.cast,stroke:'none',w:0,close:true});bounds.push([bx2+rx,by2+ry],[ax-rx,ay-ry]);return api;},
    // fit everything into w x h with a margin and return the markup
    render(w,h,pad=24){
      const xs=bounds.map(p=>p[0]), ys=bounds.map(p=>p[1]);
      const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
      const k=Math.min((w-2*pad)/(x1-x0),(h-2*pad)/(y1-y0)), ox=(w-(x1-x0)*k)/2-x0*k, oy=(h-(y1-y0)*k)/2-y0*k;
      api.k=k;
      return items.map(it=>{
        let d='';
        it.pts.forEach((p,i)=>{
          if(p[0]==='A')d+=`A${r1(p[1]*k)} ${r1(p[2]*k)} ${p[3]} ${p[4]} ${p[5]} ${r1(p[6]*k+ox)} ${r1(p[7]*k+oy)}`;
          else d+=(i?'L':'M')+r1(p[0]*k+ox)+' '+r1(p[1]*k+oy);
        });
        if(it.close)d+='Z';
        return `<path d="${d}" fill="${it.fill}"${it.stroke&&it.stroke!=='none'?` stroke="${it.stroke}" stroke-width="${it.w}"`:''}${it.dash?` stroke-dasharray="${it.dash}"`:''}${it.op?` opacity="${it.op}"`:''}/>`;
      }).join('');
    },
  };
  return api;
}
function convex(pts){
  const p=[...pts].sort((a,b)=>a[0]-b[0]||a[1]-b[1]), cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const lo=[],up=[];
  for(const q of p){while(lo.length>1&&cross(lo.at(-2),lo.at(-1),q)<=0)lo.pop();lo.push(q);}
  for(const q of p.reverse()){while(up.length>1&&cross(up.at(-2),up.at(-1),q)<=0)up.pop();up.push(q);}
  return lo.slice(0,-1).concat(up.slice(0,-1));
}
