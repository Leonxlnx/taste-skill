// Refine closed, hand-marked outlines. For each sample along a guide, look
// across it for a strong edge. Minimise contrast cost, displacement and
// changes of displacement together, including the last-to-first join.
// Self-contained so the exact same solver runs in the offline editor.
export function trace(input){
  if(typeof input.src==='string'){
    if(!/^data:image\/webp;base64,[a-zA-Z0-9+/]+=*$/.test(input.src))
      throw Error('Use the local WebP preview.');
    const img=new Image();
    img.src=input.src;
    return img.decode().then(()=>{
      const width=img.naturalWidth,height=img.naturalHeight;
      if(width>2000||height>2000)throw Error('Use a smaller preview.');
      const el=document.createElement('canvas'),ctx=el.getContext('2d');
      el.width=width;el.height=height;
      ctx.drawImage(img,0,0);
      const data=ctx.getImageData(0,0,width,height).data;
      const loops=trace({width,height,data,paths:input.paths,reach:input.reach});
      return {width,height,loops};
    });
  }
  const {width:w,height:h,data,paths,reach=1.5}=input;
  if(![w,h].every(n=>Number.isSafeInteger(n)&&n>=24&&n<=2000)||
      !ArrayBuffer.isView(data)||data.BYTES_PER_ELEMENT!==1||data.length!==4*w*h)
    throw Error('Use an image at least 24px wide and tall, up to 2000px on the long side.');
  if(!(reach>=0&&reach<=5&&Number.isFinite(reach)))throw Error('Use a reach from 0 to 5%.');
  if(!Array.isArray(paths)||paths.length>8)throw Error('Use up to eight outlines.');
  const clamp=(n,m)=>Math.min(m,Math.max(0,n));
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const radius=reach?Math.min(84,Math.max(1,Math.round(Math.min(w,h)*reach/100))):0;
  let length=0,marks=0;
  const curves=paths.map(path=>{
    if(!Array.isArray(path)||path.length<3||(marks+=path.length)>256)
      throw Error('Use at least three points per outline and at most 256 in total.');
    const points=path.map(pair=>{
      if(!Array.isArray(pair)||pair.length!==2||
          !pair.every(n=>Number.isFinite(n)&&n>=0&&n<=100))
        throw Error('Mark points inside the picture with x,y percentages.');
      return [pair[0]*w/100,pair[1]*h/100];
    });
    let count=0;
    for(let i=0;i<points.length;i++){
      const d=dist(points[i],points[(i+1)%points.length]);
      if(d<.3)throw Error('Separate the points. The last joins the first automatically.');
      count+=Math.ceil(d);
    }
    length+=count;
    if(count<8)throw Error('Mark a larger shape.');
    if(length>12*(w+h)||length*(radius*2+1)>2400000)
      throw Error('Use a smaller reach or fewer loops.');
    return points;
  });
  const result=curves.map(guide=>radius?fit(guide):guide);
  const number=x=>Math.round(x*10)/10;
  return result.map(loop=>loop.map(([x,y])=>[number(x),number(y)]));

  function fit(guide){
    const chain=[];
    for(let j=0;j<guide.length;j++){
      const [x,y]=guide[j],b=guide[(j+1)%guide.length],n=Math.ceil(dist(guide[j],b));
      for(let k=0;k<n;k++)chain.push([x+(b[0]-x)*k/n,y+(b[1]-y)*k/n]);
    }
    const n=chain.length,r=radius,s=2*r+1;
    const offsets=new Float32Array(2*n),cost=new Float32Array(n*s);
    const prev=new Float32Array(s),next=new Float32Array(s);
    const back=new Int8Array(n*s);
    const step=[0,.061,.215,.47];
    const c=new Float32Array(8);
    // Sampling with pixel centres keeps an exact flat edge at the pixel
    // boundary. Consider both colour contrast and changes in opacity.
    function at(x,y,j){
      const X=clamp(x-.5,w-1),Y=clamp(y-.5,h-1);
      const ix=Math.min(w-2,X|0),iy=Math.min(h-2,Y|0);
      const fx=X-ix,fy=Y-iy;
      const p=4*(iy*w+ix),q=p+4*w;
      const a=(1-fx)*(1-fy),b=fx*(1-fy),d=(1-fx)*fy,e=fx*fy;
      for(let k=0;k<4;k++){
        c[j+k]=data[p+k]*a+data[p+k+4]*b+data[q+k]*d+data[q+k+4]*e;
      }
    }
    function contrast(x,y,nx,ny,d){
      at(x+nx*d,y+ny*d,0);at(x-nx*d,y-ny*d,4);
      const dr=c[0]-c[4],dg=c[1]-c[5],db=c[2]-c[6],da=c[3]-c[7];
      return Math.sqrt(.26*dr*dr+.53*dg*dg+.21*db*db+.5*da*da);
    }
    const stride=Math.min(n>>2,Math.max(2,Math.min(8,Math.round(r*.35))));
    for(let i=0;i<n;i++){
      const [x,y]=chain[i],a=chain[(i+n-stride)%n],b=chain[(i+stride)%n];
      const len=dist(a,b)||1,nx=offsets[i*2]=(a[1]-b[1])/len,ny=offsets[i*2+1]=(b[0]-a[0])/len;
      const rail=(x===0||x===w||y===0||y===h);
      const bend=Math.max(0,1-len/(dist(a,chain[i])+dist(b,chain[i])));
      const tether=.33+1.5*bend;
      for(let j=-r;j<=r;j++){
        const px=x+j*nx,py=y+j*ny;
        let v=5;
        if(!rail&&px>=0&&px<=w&&py>=0&&py<=h){
          const local=contrast(px,py,nx,ny,.87),area=contrast(px,py,nx,ny,2.7);
          v=tether*(j/r)**2-.73*local/(18+local)-.49*area/(28+area);
        }else if(!j)v=0;
        cost[i*s+j+r]=v;
      }
    }
    // Warm up for one lap. Freeze the seam offset, then explicitly close
    // the second lap there. This keeps the start from cutting a corner.
    const choose=()=>{
      let end=0;
      for(let j=1;j<s;j++)if(prev[j]<prev[end])end=j;
      return end;
    };
    for(let pass=0;pass<2;pass++){
      const first=pass?choose():r;
      if(pass){prev.fill(Infinity);prev[first]=0}
      for(let i=0;i<n;i++){
        const row=i*s;
        for(let j=0;j<s;j++){
          let best=prev[j],jump=0;
          for(let m=Math.max(0,j-3);m<=Math.min(s-1,j+3);m++){
            const t=prev[m]+step[Math.abs(m-j)];
            if(t<best){best=t;jump=m-j}
          }
          next[j]=cost[row+j]+best;
          back[row+j]=jump;
        }
        prev.set(next);
      }
      if(!pass)continue;
      const turn=new Float32Array(n);
      let j=first;
      for(let i=n-1;i>=0;i--){
        const p=i*s+j;
        const l=cost[p-1],m=cost[p],q=cost[p+1],d=l+q-2*m;
        const sub=j>0&&j<s-1&&l>=m&&q>=m&&d>.003?(l-q)/d*.5:0;
        turn[i]=j-r+sub;
        j+=back[p];
      }
      const raw=chain.map(([x,y],i)=>{
        if(x===0||y===0||x===w||y===h)return [x,y];
        const move=(turn[(i+n-1)%n]+2*turn[i]+turn[(i+1)%n])*.25;
        return [clamp(x+offsets[i*2]*move,w),clamp(y+offsets[i*2+1]*move,h)];
      });
      // Drop samples within a fraction of a pixel of their neighbours.
      raw.push(raw[0]);
      const use=new Uint8Array(n+1);use[0]=1;
      const stack=[0,n];
      while(stack.length){
        const hi=stack.pop(),lo=stack.pop();
        const [x,y]=raw[lo],dx=raw[hi][0]-x,dy=raw[hi][1]-y;
        const den=dx*dx+dy*dy||1;
        let far=.34**2,index=-1;
        for(let i=lo+1;i<hi;i++){
          const a=raw[i][0]-x,b=raw[i][1]-y;
          const t=clamp((a*dx+b*dy)/den,1);
          const d=(a-t*dx)**2+(b-t*dy)**2;
          if(d>far){far=d;index=i}
        }
        if(index!==-1){use[index]=1;stack.push(lo,index,index,hi)}
      }
      const simple=raw.filter((_,i)=>use[i]);
      return simple.length>=3?simple:guide;
    }
  }
}

// A regular image and its mask share intrinsic dimensions and crop.
// Only the content behind the subject is masked. No foreground duplicate.
export function stencil({width:w,height:h,loops,name='subject',x=50,y=50}){
  if(![w,h].every(n=>Number.isSafeInteger(n)&&n>=24&&n<=2000)||
      ![x,y].every(n=>Number.isFinite(n)&&n>=0&&n<=100)||
      typeof name!=='string'||!/^[a-z][a-z0-9-]{0,30}$/.test(name))throw Error('Check the frame.');
  if(!Array.isArray(loops)||!loops.length||loops.length>8)throw Error('Close an outline.');
  let count=0;
  const path=loops.map(loop=>{
    if(!Array.isArray(loop)||loop.length<3||(count+=loop.length)>48000)
      throw Error('Check the outlines.');
    return 'M'+loop.map(pair=>{
      if(!Array.isArray(pair)||pair.length!==2||!pair.every((n,i)=>Number.isFinite(n)&&n>=0&&n<=(i?h:w)))
        throw Error('Use points inside the picture.');
      return pair.map(n=>Math.round(n*10)/10).join(' ');
    }).join('L')+'Z';
  }).join('');
  const svg=d=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><path fill="white" fill-rule="evenodd" d="'+d+'"/></svg>';
  const front=svg(path),back=svg('M0 0H'+w+'V'+h+'H0Z'+path);
  const scope='[data-ts-layers="'+name+'"]';
  const url='url("data:image/svg+xml,'+encodeURIComponent(back)+'")';
  const css=[
    scope+' {',
    '  --ts-crop: '+x+'% '+y+'%;',
    '  position: relative; isolation: isolate; overflow: clip;',
    '  aspect-ratio: '+w+' / '+h+';',
    '}',
    scope+' > img, '+scope+' > [data-ts-behind] {',
    '  position: absolute; inset: 0; width: 100%; height: 100%;',
    '  display: block; padding: 0; margin: 0; border: 0;',
    '}',
    scope+' > img { z-index: -2; object-fit: cover; object-position: var(--ts-crop); }',
    scope+' > [data-ts-behind] {',
    '  z-index: -1; pointer-events: none;',
    '  --ts-matte: '+url+';',
    '  -webkit-mask: var(--ts-matte) var(--ts-crop) / cover no-repeat;',
    '  mask: var(--ts-matte) var(--ts-crop) / cover no-repeat;',
    '}',
    '@media (forced-colors: active) {',
    '  '+scope+' > [data-ts-behind] { display: none; }',
    '}',''
  ].join('\n');
  const html='<div data-ts-layers="'+name+'">\n'+
    '  <img src="photo.webp" width="'+w+'" height="'+h+'" alt="">\n'+
    '  <div data-ts-behind aria-hidden="true">\n'+
    '    <!-- Move a decorative child here. Keep this wrapper still. -->\n'+
    '  </div>\n'+
    '  <!-- Put the readable title, controls and links here. -->\n'+
    '</div>\n';
  return {front,back,css,html,path};
}
