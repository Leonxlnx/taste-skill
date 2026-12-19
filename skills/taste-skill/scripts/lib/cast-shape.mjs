// Form a relief directly from font coverage. The same solver can run in
// a local worker without a font, WebGL or a copy of the word.
import './help.mjs';

export function surface() {
  const floats = n => new Float32Array(n);

  function blur(buf,w,h,r) {
    const temp = floats(w*h);
    function sweep(a,b,step,size) {
      const row = step===1?w:1;
      for(let i=0;i<buf.length/size;i++) {
        const base=row*i;
        let s=0;
        for(let k=0;k<r;k++)s+=a[base+k*step];
        for(let j=0;j<size;j++) {
          if(j+r<size)s+=a[base+(j+r)*step];
          if(j>r)s-=a[base+(j-r-1)*step];
          b[base+j*step]=s/(2*r+1);
        }
      }
    }
    sweep(buf,temp,1,w);
    sweep(temp,buf,w,h);
  }

  // Solve the Poisson equation with pressure inside each stroke and zero
  // on the contour. Coarse grids carry pressure across the entire letter.
  // Relax in alternating directions on each finer grid to recover detail.
  function pressure(a,w,h,depth=0) {
    const u=floats(a.length);
    let pass=28;
    if(Math.min(w,h)>15 && depth<7) {
      const cw=Math.ceil(w/2),ch=Math.ceil(h/2),coarse=floats(cw*ch);
      for(let y=1;y<h-1;y++)for(let x=1,i=y*w+1;x<w-1;x++,i++)
        coarse[(y>>1)*cw+(x>>1)]+=.25*a[i];
      const prev=pressure(coarse,cw,ch,depth+1);
      // Double the scale, so the solution scales by four. Interpolate
      // between the centers of the coarser cells.
      for(let y=2;y<h-2;y++) {
        const upper=(y>>1)*cw, lower=upper+((y&1)?cw:-cw);
        for(let x=2,i=y*w+2;x<w-2;x++,i++) {
          if(!a[i])continue;
          const j=x>>1,k=j+((x&1)?1:-1);
          u[i]=a[i]*(2.25*prev[upper+j]+.75*(prev[lower+j]+prev[upper+k])+.25*prev[lower+k]);
        }
      }
      pass=depth?12:8;
    }
    for(let n=0;n<pass;n++) {
      const d=(n&1)?-1:1;
      for(let y=d===1?1:h-2;y>0&&y<h-1;y+=d) {
        const first=y*w;
        for(let i=first+(d===1?1:w-2);i>first&&i<first+w-1;i+=d) {
          if(!a[i])continue;
          const avg=.25*(1+u[i-1]+u[i+1]+u[i-w]+u[i+w]);
          u[i]=Math.max(0,1.52*a[i]*avg-.52*u[i]);
        }
      }
    }
    return u;
  }

  function relief({w,h,alpha,px,depth}) {
    const u=pressure(alpha,w,h);
    const sw=Math.min(9,Math.max(1,Math.round(px*.006)));
    let peak=0;
    for(let i=0;i<u.length;i++) {
      // A long straight stroke now has a round cross section.
      const z=Math.sqrt(2*u[i]);
      if(z>peak)peak=z;
      u[i]=z;
    }
    if(!peak)throw Error('The lettering has no visible surface.');
    blur(u,w,h,sw);
    blur(u,w,h,sw);
    const nx=floats(w*h),ny=floats(w*h),nz=floats(w*h);
    for(let y=2;y<h-2;y++)for(let x=2,i=y*w+2;x<w-2;x++,i++) {
      if(!alpha[i])continue;
      const dx=(u[i-1]-u[i+1])*depth/200,dy=(u[i-w]-u[i+w])*depth/200;
      const iz=1/Math.sqrt(1+dx*dx+dy*dy);
      nx[i]=dx*iz;
      ny[i]=dy*iz;
      nz[i]=iz;
    }
    return {w,h,nx,ny,nz,alpha,u,peak,px};
  }
  return {blur,relief};
}

export function imprint({title,weight,tracking,width,material,round,depth},face,blur) {
  const canvas=globalThis.document?document.createElement('canvas'):new OffscreenCanvas(1,1);
  const g=canvas.getContext('2d',{willReadFrequently:true});
  function set(px) {
    g.font=weight+' '+px+'px '+face;
    g.letterSpacing=(tracking*px/1000)+'px';
    g.fontKerning='normal';
    g.textBaseline='alphabetic';
    return g.measureText(title);
  }
  const m=set(600),advance=m.actualBoundingBoxLeft+m.actualBoundingBoxRight;
  const rise=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
  const pile=material==='wool'?.038:0;
  const px=Math.floor(600*Math.min(3,(width-20)/(advance+1200*pile),Math.min(1100,width*.9)/(rise+1200*pile)));
  if(!(px>=32))throw Error('Use a shorter word or a wider export.');
  const pad=9+Math.ceil(pile*px);
  const a=set(px);
  const w=Math.ceil(a.actualBoundingBoxLeft+a.actualBoundingBoxRight)+2*pad;
  const h=Math.ceil(a.actualBoundingBoxAscent+a.actualBoundingBoxDescent)+2*pad;
  if(!(w>2*pad&&h>2*pad&&w<=2450&&h<=1180))throw Error('Use a different word or a smaller export.');
  canvas.width=w;
  canvas.height=h;
  set(px);
  g.fillText(title,a.actualBoundingBoxLeft+pad,a.actualBoundingBoxAscent+pad);
  const rgba=g.getImageData(0,0,w,h).data;
  const alpha=new Float32Array(w*h);
  for(let i=0;i<alpha.length;i++)alpha[i]=rgba[4*i+3]/255;

  // Keep the original contour when rounding would erase a small mark or
  // cut through a stroke. Use the spare red and green bytes of the black
  // mask as visit flags for the two connected-component walks.
  function preserve() {
    const queue=new Int32Array(alpha.length),check=new Int32Array(alpha.length);
    function walk(start,list,after) {
      let n=1;
      list[0]=start;
      rgba[start*4+after]=1;
      for(let j=0;j<n;j++) {
        const p=list[j];
        for(let base=p-w;base<=p+w;base+=w)for(let k=base-1;k<=base+1;k++) {
          if(k<0||k>=alpha.length||rgba[k*4+after]||(after?alpha[k]<.5:rgba[k*4+3]<128))continue;
          rgba[k*4+after]=1;
          list[n++]=k;
        }
      }
      return n;
    }
    for(let i=0;i<alpha.length;i++) {
      if(rgba[i*4]||rgba[i*4+3]<128)continue;
      const n=walk(i,queue,0);
      let retained=0,start;
      for(let j=0;j<n;j++)if(alpha[queue[j]]>=.5) { retained++; start=queue[j]; }
      if(retained>=n*.77 && walk(start,check,1)===retained)continue;
      for(let j=0;j<n;j++) {
        const p=queue[j];
        for(let base=p-w;base<=p+w;base+=w)for(let k=base-1;k<=base+1;k++)
          alpha[k]=rgba[4*k+3]/255;
      }
    }
  }

  // Small repeated steps round a corner without closing the holes of
  // a letter. Preserve the union of the original counters and spaces.
  const r=Math.min(Math.round(px*round*.000175*(weight===400?1:Math.min(1,weight/805))),Math.floor(Math.min(w,h)/20));
  if(r>1) {
    for(let n=0;n<7;n++) {
      blur(alpha,w,h,r);
      blur(alpha,w,h,r);
      for(let i=0;i<alpha.length;i++) {
        const cut=.5+(alpha[i]-.485)*r*2.35;
        alpha[i]=Math.max(0,Math.min(rgba[4*i+3]/255,cut));
      }
    }
    preserve();
    for(let i=0;i<alpha.length;i++)alpha[i]=Math.round(255*alpha[i])/255;
  }
  return {w,h,alpha,px,depth};
}
