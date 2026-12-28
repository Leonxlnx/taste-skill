// Opaque print on a developable surface, orthographic camera.
// The spine carries all the curvature. Vertical rulings keep their length.
// Coordinates, sizes and picks are in the caller's local canvas units.
export const forms = Object.freeze(['arc','sleeve','pleat','wave','turn','spiral','loop']);
const rad = Math.PI/180, tau = 2*Math.PI;
const clip = (v,lo=0,hi=1) => Math.min(hi,Math.max(lo,v));

function tangent(form,x,folds,phase) {
  switch (form) {
    case 'arc': return (0.5-x)*2.65;
    case 'loop': return (0.5-x)*tau;
    case 'sleeve': {
      const d = Math.abs(x-.5);
      return Math.sign(.5-x)*Math.PI*clip((d-.155)/.19);
    }
    case 'pleat': return ((Math.floor(x*folds)&1) ? -1 : 1)*1.32;
    case 'turn': return Math.PI*clip((x-1.08+1.32*phase)/.16);
    case 'wave': return 1.32*Math.sin((x*1.35-phase)*tau);
    case 'spiral': return (.81-Math.sqrt(x+.12))*tau*1.95;
  }
}

// Project the sheet along a short row of lights. Diffuse light turns a
// hard shadow into a penumbra. Grazing and self intersections fade out.
function illuminate(facets,height) {
  const size=512, light=new Float32Array(size), n=5;
  for(let j=0;j<n;j++){
    const angle=.644+(j-2)*.098, c=Math.cos(angle), s=Math.sin(angle);
    let min=Infinity, max=-Infinity;
    light.fill(-Infinity);
    for(const f of facets) {
      const a=f.x*c+f.z*s, b=a+f.dx*c+f.dz*s;
      f.a=a; f.b=b; f.l=f.z*c-f.x*s;
      min=Math.min(min,a,b); max=Math.max(max,a,b);
    }
    if(max-min<.01) continue;
    const slot=q=>clip((q-min)*(size-1)/(max-min),0,size-1);
    for(const f of facets) {
      const a=slot(f.a), b=slot(f.b);
      const step=f.dz*c-f.dx*s;
      for(let i=Math.ceil(Math.min(a,b));i<=Math.floor(Math.max(a,b));i++)
        light[i]=Math.max(light[i],f.l+step*(b===a?0:(i-a)/(b-a)));
    }
    for(const f of facets) {
      const i=Math.round(slot((f.a+f.b)*.5));
      const gap=light[i]-f.l-(f.dz*c-f.dx*s)*.5;
      const t=gap*.95/height;
      const incidence=(f.front?1:-1)*Math.cos(f.theta-angle);
      if(incidence<=0 || gap<=0 || t>=1.13)continue;
      const weight=clip(incidence*2)*clip((gap-(max-min)*.006)/(height*.06))*clip((1.13-t)*5)/n;
      if(weight===0)continue;
      f.shadow=(f.shadow||0)+t*weight;
      f.softness=(f.softness||0)+weight;
    }
  }
  for(const f of facets)if(f.softness)f.shadow/=f.softness;
}

export function sheetGeometry({
  width, height, x=0, y=0, form='arc', amount=1, phase=0, folds=8,
  turn=0, tilt=18, bank=0, facets=120, anchor, light=true
}={}) {
  if(![width,height,x,y,amount,phase,turn,tilt,bank].every(Number.isFinite) ||
     width<=0 || height<=0 || amount<0 || amount>1 || Math.abs(tilt)>=89 ||
     !Number.isInteger(facets) || facets<8 || facets>512 ||
     !Number.isInteger(folds) || folds<2 || folds>48 ||
     !(forms.includes(form) || typeof form==='function') ||
     (anchor!==undefined && (!Number.isFinite(anchor)||anchor<0||anchor>1)))
    throw RangeError('Check the sheet dimensions, angles, position and form.');
  const num=form==='pleat'?folds:facets;
  const ct=Math.cos(tilt*rad),st=Math.sin(tilt*rad);
  const c=Math.cos(bank*rad),s=Math.sin(bank*rad);
  let px=0,pz=0,xmin=0,xmax=0,zmin=0,zmax=0;
  const order=[];
  for(let i=0;i<num;i++) {
    const u=(i+.5)/num;
    const curve=typeof form==='function'?form(u,phase):tangent(form,u,folds,phase);
    if(!Number.isFinite(curve))throw RangeError('Expected a tangent angle in radians.');
    const theta=curve*amount-turn*rad;
    const dx=Math.cos(theta)*width/num,dz=Math.sin(theta)*width/num;
    order.push({i,x:px,z:pz,dx,dz,theta,front:dx>=0});
    px+=dx; pz+=dz;
    xmin=Math.min(xmin,px);xmax=Math.max(xmax,px);
    zmin=Math.min(zmin,pz);zmax=Math.max(zmax,pz);
  }
  const along=u=>{
    const f=order[Math.min(num-1,Math.floor(num*u))];
    const k=num*u-f.i;
    return {f,k,px:f.x+k*f.dx,pz:f.z+k*f.dz};
  };
  const centre=anchor==null?{px:(xmin+xmax)/2,pz:(zmin+zmax)/2}:along(anchor);
  for (const f of order) {
    f.x-=centre.px; f.z-=centre.pz;
    f.y=f.z*st-height*ct/2;
    f.dy=f.dz*st;
  }
  const span=height*ct;
  if(light)illuminate(order,height);
  const sorted=[...order].sort((a,b)=>(a.z-b.z)+(a.dz-b.dz)*.5);
  // Screen coordinates of a fixed spot on the paper. u and v run from 0 to 1.
  function point(u,v) {
    if(!Number.isFinite(u)||!Number.isFinite(v)||u<0||u>1||v<0||v>1)
      throw RangeError('Expected paper coordinates between zero and one.');
    const v0=(v-.5)*height;
    const {px,pz,f}=along(u), py=pz*st+v0*ct;
    return {x:x+px*c-py*s,y:y+px*s+py*c,z:pz*ct-v0*st,front:f.front};
  }
  function pick(screenX,screenY) {
    const localX=(screenX-x)*c+(screenY-y)*s;
    const localY=(screenY-y)*c-(screenX-x)*s;
    for(let i=num-1;i>=0;i--) {
      const f=sorted[i],k=(localX-f.x)/f.dx;
      if (!(k>=-1e-8 && k<=1+1e-8) || Math.abs(f.dx)<1e-8) continue;
      const v=(localY-f.y-f.dy*k)/span;
      if (v>=-1e-8 && v<=1+1e-8) return {u:(f.i+clip(k))/num,v:clip(v),front:f.front};
    }
    return null;
  }
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
  for(let i=0;i<=num;i++){
    for(let v=0;v<=1;v++){
      const p=point(i/num,v);
      left=Math.min(left,p.x); right=Math.max(right,p.x);
      top=Math.min(top,p.y); bottom=Math.max(bottom,p.y);
    }
  }
  return {x,y,c,s,span,facets:sorted,point,pick,bounds:{left,top,right,bottom}};
}

// A tight orthographic fit for a resting view. For animation, use the
// returned dimensions as constants so the camera stays put.
export function fitSheet(boxWidth,boxHeight,geometry,padding=.08) {
  if(![boxWidth,boxHeight,padding].every(Number.isFinite) || boxWidth<=0 ||
     boxHeight<=0 || padding<0 || padding>=.5)
    throw RangeError('Check the available area and padding.');
  const {left,top,right,bottom}=sheetGeometry({...geometry,x:0,y:0,light:false}).bounds;
  const scale=(1-2*padding)*Math.min(boxWidth/(right-left),boxHeight/(bottom-top));
  return {width:geometry.width*scale,height:geometry.height*scale,
    x:(boxWidth-(left+right)*scale)*.5,y:(boxHeight-(top+bottom)*scale)*.5};
}

// Draw an opaque local print. A supplied back reads normally when turned.
// The caller owns animation and clears the canvas. No loop or event listeners.
export function paper(ctx,front,options={}) {
  const {
    back=front,shade=.72,gloss=.18,offset=0,light=true,edge,side,
    width=front.naturalWidth||front.width,height=front.naturalHeight||front.height,
    x=ctx.canvas.width/2,y=ctx.canvas.height/2
  }=options;
  const extent=image=>[image.naturalWidth||image.width,image.naturalHeight||image.height];
  const [fw,fh]=extent(front), [bw,bh]=extent(back);
  if(side!==undefined && side!=='front' && side!=='back')throw RangeError('Use front or back, or omit side.');
  if(![fw,fh,bw,bh].every(v=>Number.isFinite(v)&&v>0) ||
     ![shade,gloss,offset].every(Number.isFinite) || shade<0 || shade>1 || gloss<0 || gloss>1 ||
     front===ctx.canvas || back===ctx.canvas)
    throw TypeError('Use loaded print textures and finite amounts.');
  const mesh=sheetGeometry({...options,width,height,x,y,light:light&&shade!==0});
  const {s,c,facets,span}=mesh;
  const n=facets.length,original=ctx.globalAlpha;
  // Interpolate the normals of adjacent facets across a curved print.
  // Keep actual corners sharp on accordion folds.
  const tone=angle=>{
    const lum=clip(Math.cos(angle-.644)*.66+.34);
    const dim=clip((1-lum)*shade*.89,0,.91);
    const spot=clip(Math.pow(clip(Math.cos(angle-.36)),24)*gloss);
    const opacity=dim*(1-spot)+spot;
    const value=opacity>0?Math.round(238*spot/opacity):0;
    return 'rgba('+(10+value)+','+(8+value)+','+(18+value)+','+opacity.toFixed(4)+')';
  };
  const lighting=light && (shade || gloss);
  const corners=options.form==='pleat';
  const normals=lighting&&Array(n);
  if(lighting)for(const f of facets)normals[f.i]=f.theta;
  ctx.save();
  try {
    ctx.transform(c,s,-s,c,x,y);
    const m=ctx.getTransform(), px=.82/(Math.hypot(m.a,m.b)||1);
    ctx.imageSmoothingEnabled=true;
    for(const f of facets) {
      const {front:face,dx,dy,theta,i}=f;
      if(Math.abs(dx)<.02*px || side!==undefined&&face!==(side==='front'))continue;
      const W=face?fw:bw,H=face?fh:bh,source=face?front:back;
      const sign=face?1:-1;
      const kx=face?f.x:f.x+dx, ky=face?f.y:f.y+dy;
      const ax=dx*sign,ay=dy*sign;
      const cell=W/n, expand=Math.min(.48,px/ax);
      const ix=face?i:n-1-i;
      const lo=ix!==0?-expand:0,hi=ix!==n-1?1+expand:1;
      // Keep neighboring sample edges overlapped by a device pixel to
      // avoid hairline gaps. A texture offset only affects printed ink.
      ctx.setTransform(m.a*ax+m.c*ay,m.b*ax+m.d*ay,m.c*span,m.d*span,
        m.e+m.a*kx+m.c*ky, m.f+m.b*kx+m.d*ky);
      ctx.globalAlpha=original;
      let u=lo;
      const shift=offset-Math.floor(offset);
      while(u<hi-1e-8) {
        const at=(ix+u)/n+shift, start=(at-Math.floor(at))*W;
        const length=Math.min(hi-u,(W-start)/cell);
        if(length<=1e-8){u+=1e-8;continue}
        ctx.drawImage(source,start,0,length*cell,H,u,0,length,1);
        u+=length;
      }
      if(lighting) {
        const correction=face?0:Math.PI;
        const left=normals[i-sign]??theta,right=normals[i+sign]??theta;
        if(corners||left===theta&&right===theta)ctx.fillStyle=tone(theta+correction);
        else {
          const g=ctx.createLinearGradient(0,0,1,0);
          const shadeAt=a=>tone((Math.abs(a-theta)<.4?(a+theta)/2:theta)+correction);
          g.addColorStop(0,shadeAt(left));g.addColorStop(1,shadeAt(right));
          ctx.fillStyle=g;
        }
        ctx.fillRect(lo,0,hi-lo,1);
        if(f.shadow!==undefined && shade) {
          ctx.globalAlpha=original*clip(shade*.64*f.softness);
          const shadow=ctx.createLinearGradient(0,0,0,1);
          shadow.addColorStop(clip(f.shadow*.84-.01),'rgba(10,8,18,0)');
          shadow.addColorStop(clip(f.shadow*1.12+.025),'#0a0812');
          ctx.fillStyle=shadow;
          ctx.fillRect(lo,0,hi-lo,1);
        }
      }
      if(edge) {
        ctx.globalAlpha=original;
        ctx.fillStyle=edge;
        const t=Math.min(.25,px/span);
        ctx.fillRect(lo,0,hi-lo,t);
        ctx.fillRect(lo,1-t,hi-lo,t);
      }
    }
  } finally {ctx.restore()}
  return mesh;
}
