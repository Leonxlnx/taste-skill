// Sample artwork for the editor. Sweep a machined tube over a closed
// space curve. Compute local occlusion from other sections of the tube.
// No image APIs, network or GPU context required.
export function casting(width,height,{form=0,tilt=-.23,turn=.34,bank=.09,zoom=1,finish=0}={}){
  if(![width,height].every(x=>Number.isInteger(x)&&x>0&&x<=4096)||width*height>6e6)throw Error('Use up to six megapixels.');
  const {sin,cos,hypot,sqrt,min,max,pow,round,PI,abs}=Math;
  const tau=2*PI;
  const plus=([a,b,c],[x,y,z],k=1)=>[a+x*k,b+y*k,c+z*k];
  const unit=([a,b,c])=>{const r=1/hypot(a,b,c);return [a*r,b*r,c*r]};
  const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
  const rotate=(a,b,t)=>[a*cos(t)-b*sin(t),a*sin(t)+b*cos(t)];
  const point=t=>{
    let x,y,z;
    if(form===1){
      x=2.48*cos(t);y=1.16*sin(t*2);z=1.38*sin(t);
    }else if(form===2){
      x=2.25*cos(t);y=1.75*sin(t);z=.94*sin(t*4);
    }else if(form===3){
      const r=2.13+.56*cos(5*t);
      x=r*cos(t);y=r*sin(t);z=.91*cos(2*t+.45);
    }else{
      x=sin(t)+2*sin(2*t);y=cos(t)-2*cos(2*t);z=-sin(3*t);
    }
    [y,z]=rotate(y,z,tilt);[x,z]=rotate(x,z,turn);[x,y]=rotate(x,y,bank);
    return [x,y,z];
  };
  const radius=[.72,.88,.51,.5][form]||.72;
  const projected=([x,y,z])=>[x*13/(13-z),y*13/(13-z)];
  const count=width>=2100?784:464,sides=width>=2100?112:76;
  const line=Array.from({length:76},(_,i)=>point(tau*i/76));
  const preview=line.map(projected);
  const mid=i=>(max(...preview.map(p=>p[i]))+min(...preview.map(p=>p[i])))/2;
  const cx=mid(0),cy=mid(1);
  const scale=zoom*min(width/(max(...preview.map(p=>abs(p[0]-cx)))+radius),height/(max(...preview.map(p=>abs(p[1]-cy)))+radius))*.439;
  const depth=new Float32Array(width*height).fill(-100);
  const data=new Uint8ClampedArray(width*height*4);
  const tones=[[224,226,229],[247,239,222],[219,222,218],[11,12,17]],base=tones[finish]||tones[0];
  const channel=finish===1?[251,59,13]:finish===2?[24,41,194]:[190,192,196];
  const stark=finish===0||finish===3;
  const samples=new Float32Array(width*height*5);
  function face(A,B,C){
    const l=max(0,Math.ceil(min(A[0],B[0],C[0]))),r=min(width-1,Math.floor(max(A[0],B[0],C[0])));
    const t=max(0,Math.ceil(min(A[1],B[1],C[1]))),b=min(height-1,Math.floor(max(A[1],B[1],C[1])));
    if(r<l||b<t)return;
    const ax=B[0]-A[0],ay=B[1]-A[1],bx=C[0]-A[0],by=C[1]-A[1];
    const d=1/(ax*by-ay*bx);
    if(!Number.isFinite(d))return;
    for(let y=t;y<=b;y++){
      let i=y*width+l;
      for(let x=l;x<=r;x++,i++){
        const s=((x-A[0])*by-(y-A[1])*bx)*d;
        if(s<-.00001||s>1.00001)continue;
        const u=(ax*(y-A[1])-ay*(x-A[0]))*d;
        if(u<-.00001||s+u>1.00001)continue;
        const f=1-s-u;
        const z=f*A[2]+s*B[2]+u*C[2];
        if(z<=depth[i])continue;
        depth[i]=z;
        const p=5*i;
        for(let j=0;j<5;j++)samples[p+j]=f*A[j+3]+s*B[j+3]+u*C[j+3];
      }
    }
  }
  let previous;
  for(let i=0;i<=count;i++){
    const t=i*tau/count,origin=point(t),tangent=unit(plus(point(t+.001),point(t-.001),-1));
    const a=unit(cross(tangent,[0,0,1])),b=cross(tangent,a);
    const loop=[];
    for(let j=0;j<=sides;j++){
      const u=j*tau/sides;
      const normal=plus(plus([0,0,0],a,cos(u)),b,sin(u));
      const q=plus(origin,normal,radius);
      let occlusion=0;
      for(const mid of line){
        const x=mid[0]-q[0],y=mid[1]-q[1],z=mid[2]-q[2],d=x*x+y*y+z*z;
        const dot=x*normal[0]+y*normal[1]+z*normal[2];
        if(dot>0)occlusion+=dot/((d+.15)*sqrt(d+.15));
      }
      const [x,y]=projected(q);
      const ao=1/(1+occlusion*.155*radius);
      const v=[(x-cx)*scale+width/2,(y-cy)*scale+height/2,q[2],...normal,ao,i/count];
      if(previous&&j){
        face(previous[j-1],loop[j-1],v);
        face(previous[j-1],v,previous[j]);
      }
      loop.push(v);
    }
    previous=loop;
  }
  const ramp=(a,b,t)=>{const u=max(0,min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
  const band=(x,w,k)=>ramp(w+k,w-k,abs(x));
  let seed=421151;
  for(let i=0;i<depth.length;i++){
    const p=i*4;
    seed=Math.imul(seed,1664525)+1013904223>>>0;
    const grain=(seed/4294967296-.5);
    data[p+3]=255;
    if(depth[i]<-90){
      const shade=grain*3+(1-i/depth.length)*6;
      for(let k=0;k<3;k++)data[p+k]=base[k]+shade;
      continue;
    }
    const idx=5*i;
    const len=1/sqrt(samples[idx]**2+samples[idx+1]**2+samples[idx+2]**2);
    const x=samples[idx]*len,y=samples[idx+1]*len,z=samples[idx+2]*len,ao=samples[idx+3];
    // Strip lights, a warm bounce card, a sharp lower horizon.
    const rx=2*x*z,ry=2*y*z,rz=2*z*z-1;
    const h=ry-rx*.17+.03;
    const key=band(h+.41,.22,.055)*ramp(-.81,-.65,rz);
    const hair=band(h+.11,.012,.014)*ramp(.42,.12,rx);
    const edge=band(rx+.89-ry*.06,.047,.03);
    const floor=band(h-.66,.19,.085);
    const pin=band(h-.91,.023,.02);
    const shadow=band(h+.8,.11,.08);
    const light=key+hair*.67+edge*.85+pin;
    const mat=.25+.7*max(0,.66*z-.68*y-.3*x);
    const spec=.1*light+.39*pow(max(0,1-z),4);
    const haze=1-ramp(-.08,.035,h);
    const high=pow(max(0,1-z),3);
    const refl=.08+.27*haze+.27*ramp(-.9,.05,h)*haze+.12*ramp(.1,.8,h)+.76*light+.52*floor-.22*shadow;
    const cut=samples[idx+4]*141;
    const groove=cos(tau*cut);
    const rings=(.56+.44*band(groove,.1,.2));
    const finishLine=pow(max(0,groove),10);
    const metal=ao*(refl-.12*finishLine+.04*rings);
    const noise=grain*(stark?9:5);
    for(let k=0;k<3;k++){
      const val=stark?(metal*(k===2?260:249)+high*125+(k===2?10:4)):
      ao*(channel[k]*(mat-.085*finishLine)+spec*255+max(0,refl-.5)*53)+(k===0?8:5);
      data[p+k]=val+noise;
    }
  }
  return data;
}
