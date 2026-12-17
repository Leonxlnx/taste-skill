// An original studio light field for rotating the reflections over the
// relief. Wool grows individual fibers directly from that same surface.
import './help.mjs';

export function lightStudio() {
  const shut=a=>a<=0?0:a>=1?1:a*a*(3-2*a);
  const box=(x,w,edge)=>1-shut((Math.abs(x)-w)/edge);
  const rgb=color=>[1,3,5].map(k=>parseInt(color.slice(k,k+2),16));
  function shine(a) {
    a=a<0?0:a*a;
    a*=a;
    a*=a;
    a*=a;
    return a;
  }
  function paper(w,h) {
    const canvas=globalThis.document?document.createElement('canvas'):new OffscreenCanvas(w,h);
    canvas.width=w;
    canvas.height=h;
    const g=canvas.getContext('2d');
    const ink=g.createImageData(w,h);
    return {b:ink.data,finish(){ g.putImageData(ink,0,0); return canvas; }};
  }

  // Precompute a reflection for each possible surface normal. Sampling
  // one small image is cheap enough for the interactive version too.
  function sphere({material,color},n=896) {
    const {b,finish}=paper(n,n);
    const [red,green,blue]=rgb(color);
    for(let i=0,k=0;i<n*n;i++,k+=4) {
      const tx=((i%n+.5)/n-.5)*1.8,ty=(((i/n|0)+.5)/n-.5)*1.8;
      const d=tx*tx+ty*ty;
      if(d>.81)continue;
      const c=2*Math.sqrt(1-d), x=tx*c,y=ty*c,z=1-d*2;
      const rx=2*x*z, ry=2*y*z, rz=2*z*z-1;
      const L=-.38*x-.61*y+.696*z;
      const r=1-Math.max(0,z),edge=r*r, rim=edge*edge;
      const desk=ry+.135*rx+.28*rz;
      const roof=box(ry+.56+.19*rx,.135,.064)*box(rx-.12,.64,.19)*shut((rz+.36)*4);
      const side=box(rx+.79-.17*ry,.036,.056)*shut((rz+.18)*6)*box(ry+.045,.51,.09);
      const door=box(rx-.68+.09*ry,.25,.068)*box(ry+.44,.39,.064)*shut((rz+.1)*8);
      const lip=box(ry-.91+.26*rx,.053,.08)*box(rx+.18,.4,.35);
      const lens=shine(.63*rx-.51*ry+.582*rz);
      const fall=shine(-.66*rx-.42*ry+.62*rz);
      let R,G,B;
      if(material==='chrome') {
        const sky=shut((.065-desk)/.118);
        const overhead=.13+shut((desk+.81)/.82)*.88;
        const floor=.051+.77*shut((desk-.16)/.65);
        const strip=box(rx+.76-.3*ry,.045,.032)*box(ry-.27,.43,.09)*shut((rz+.05)*8);
        const line=box(desk-.143,.018,.036)*shut((rz-.16)*4);
        const front=sky*overhead+(1-sky)*floor;
        const lights=.65*roof+.57*door+.74*side+strip*.75+lip*.56+line*.53+fall*.44+lens*.2;
        const s=front*(1-.38*box(rx-.31+ry*.3,.13,.54))+lights+box(desk-.39,.023,.24)*.27;
        const sun=.14*door+.08*(1-sky);
        R=s*(26+.88*red)+sun*104+rim*70+lights*10;
        G=s*(27+.88*green)+sun*47+rim*70+lights*12;
        B=s*(33+.88*blue)+23*sky+15*side+rim*80+lights*10;
      } else if(material==='glass') {
        const sky=shut((-.19-desk)/.65);
        const clear=.06+.44*r+.22*edge+.08*shut((y+.44)/.5);
        const diff=.42+.31*(1-L)+.28*sky+clear*.33;
        const glare=.23*rim+roof*.63+side*.4+door*.41+lip*.38+shine(fall)*.96+lens*.3+clear*.28;
        const caustic=shut((y+.25)/.86)*shut((.92-y)/.31);
        R=red*diff+255*(glare+caustic*.23);
        G=green*diff+255*(glare+caustic*.19);
        B=blue*diff+255*(glare+caustic*.21);
      } else {
        const amount=.30+.78*shut((L+.81)/1.8)+.09*r;
        const bounce=.048*shut((y-.31)/.5);
        const spec=.74*(roof*.49+side*.59+door*.45+lip*.28+lens*.72+fall*.48+shine(fall)*.83+rim*.27);
        const light=spec+.044*shut((L-.3)*2)+.14*edge;
        R=red*amount+252*(light+bounce);
        G=green*amount+252*(light+bounce*.86);
        B=blue*amount+252*(light+bounce*.62);
      }
      b[k]=R;
      b[k+1]=G;
      b[k+2]=B;
      b[k+3]=255;
    }
    return finish();
  }

  // Each strand grows out from the local surface, with a second
  // direction field from a loosely combed pile.
  function pile(map,b){
    const {w,h,nx,ny,nz,px,alpha}=map;
    const size=Math.max(2,Math.min(px/1024*21,28));
    let state=7639;
    const rand=()=>((state=(Math.imul(state,1664525)+1013904223)|0)>>>0)/4294967296;
    const px2=Math.max(1,px*.025);
    const base=b.slice();
    function stamp(x,y,r,g,bl,o){
      if(o<=0||x<0||y<0||x>=w||y>=h)return;
      const i=(y*w+x)*4;
      const a=b[i+3]/255;
      const v=o+a*(1-o);
      const f=o/v;
      b[i]+=(r-b[i])*f;
      b[i+1]+=(g-b[i+1])*f;
      b[i+2]+=(bl-b[i+2])*f;
      b[i+3]=255*v;
    }
    function line(x,y,dx,dy,len,r,g,bl,p,s){
      const samples=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))*len);
      for(let j=0;j<=samples;j++){
        const step=j/(1+samples);
        const t=step*len,curl=t*step*s;
        const u=x+t*dx-curl*dy,v=y+t*dy+curl*dx;
        const X=Math.floor(u),Y=Math.floor(v),fx=u-X,fy=v-Y;
        const f=p*(1-.5*step*step),l=.77+.37*step;
        stamp(X,Y,r*l,g*l,bl*l,f*(1-fx)*(1-fy));
        stamp(X+1,Y,r*l,g*l,bl*l,f*fx*(1-fy));
        stamp(X,Y+1,r*l,g*l,bl*l,f*(1-fx)*fy);
        stamp(X+1,Y+1,r*l,g*l,bl*l,f*fx*fy);
      }
    }
    const count=Math.floor(alpha.length*.43);
    for(let n=0;n<count;n++){
      const i=Math.floor(rand()*alpha.length),k=i*4;
      if(alpha[i]<.8)continue;
      const X=i%w,Y=i/w|0;
      const dir=1.3*Math.sin(X/px2+Y/px2*.51)+1.4*Math.sin(Y/px2*.47-X/px2*.78)+1.58;
      const theta=dir+1.81*(rand()-.5);
      const z=nz[i],stroke=(.4+rand()*.65)*size;
      const dx=nx[i]+(.28+.62*z)*Math.cos(theta);
      const dy=ny[i]+(.28+.62*z)*Math.sin(theta);
      const f=.69+.62*rand(),spark=rand()*rand()*(26+33*z);
      const r=f*base[k]+spark,g=f*base[k+1]+spark,bv=f*base[k+2]+spark;
      line(X+rand(),Y+rand(),dx,dy,stroke,r,g,bv,.79,(rand()-.5)*.81);
    }
  }

  function wool(map,{color,light}) {
    const {w,h,nx,ny,nz,u,alpha,peak}=map;
    const {b,finish}=paper(w,h);
    const [red,green,blue]=rgb(color);
    const dir=light*.006-.49,sx=.79*Math.sin(dir),sy=-.79*Math.cos(dir);
    let state=1257;
    for(let i=0,k=0;i<alpha.length;i++,k+=4) {
      if(!alpha[i])continue;
      const x=nx[i],y=ny[i],z=nz[i];
      const L=sx*x+sy*y+.613*z;
      const r=1-z;
      const amount=.14+.9*shut((L+.81)/1.8)+.08*(1-u[i]/peak);
      const bounce=.048*shut((y-.31)/.5);
      state=(Math.imul(state,1664525)+1013904223)|0;
      const add=252*(.078*shut((L-.5)*2)+.067*r*r)+(state/4294967296)*41;
      b[k]=red*amount+add+252*bounce;
      b[k+1]=green*amount+add+217*bounce;
      b[k+2]=blue*amount+add+156*bounce;
      b[k+3]=255*alpha[i];
    }
    pile(map,b);
    return finish();
  }

  function mask({w,h,alpha}) {
    const {b,finish}=paper(w,h);
    for(let i=0;i<alpha.length;i++)b[i*4+3]=alpha[i]*255;
    return finish();
  }
  return {sphere,wool,mask};
}
