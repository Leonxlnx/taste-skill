// Sample a small image on the user's device. Prefer local edges and
// colour change. Reuse less detail as windows are assigned. A subject
// still needs a human check. Never claim that contrast identifies it.
export function locate(sample,chart){
  const {width:w,height:h,data}=sample;
  if(![w,h].every(k=>Number.isInteger(k)&&k>0&&k<=384)||data?.length!==4*w*h)throw Error('Use a small RGBA preview.');
  const fit=(x,a,b)=>Math.max(a,Math.min(x,b));
  const energy=new Float32Array(w*h),used=new Float32Array(w*h);
  const pos=(x,y)=>(fit(y,0,h-1)*w+fit(x,0,w-1))*4;
  function change(p,q){
    const l=data[p+3]/255,r=data[q+3]/255;
    let delta=Math.abs(data[p+3]-data[q+3]);
    for(let i=0;i<3;i++)delta+=Math.abs(data[p+i]*l-data[q+i]*r);
    return delta;
  }
  let sum=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const a=change(pos(x-1,y),pos(x+1,y))+change(pos(x,y-1),pos(x,y+1));
    const b=change(pos(x-4,y),pos(x+4,y))+change(pos(x,y-4),pos(x,y+4));
    sum+=energy[y*w+x]=Math.max(0,.76*a+.6*b-18)**.72;
  }
  const mean=sum/energy.length;
  for(let i=0;i<energy.length;i++)energy[i]=Math.min(9,energy[i]/(mean+.01));
  // A fresh integral image after each crop makes large searches cheap.
  const table=new Float32Array((w+1)*(h+1));
  function refresh(){
    for(let y=0;y<h;y++){
      let row=0;
      for(let x=0;x<w;x++){
        const i=y*w+x,j=y*(w+1)+x+1;
        row+=energy[i]*(1-.85*used[i]);
        table[j+w+1]=row+table[j];
      }
    }
  }
  const at=(x,y)=>table[fit(Math.round(h*y),0,h)*(w+1)+fit(Math.round(w*x),0,w)];
  const score=(x,y,u,v)=>{
    const l=x-u/2,r=x+u/2,t=y-v/2,b=y+v/2;
    const size=(Math.round(w*r)-Math.round(w*l))*(Math.round(h*b)-Math.round(h*t));
    return (at(r,b)-at(r,t)-at(l,b)+at(l,t))/Math.max(1,size);
  };
  const views=chart.frame(),points=Array(views.length),prior=[];
  const shapes=views.map((b,i)=>({...b,i})).sort((a,b)=>b.w*b.h-a.w*a.h);
  for(const [rank,b] of shapes.entries()){
    refresh();
    const cx=.5+(b.x+b.w/2-chart.width/2)/chart.artWidth;
    const cy=.5+(b.y+b.h/2-chart.height/2)/chart.artHeight;
    let best=-Infinity,choice;
    for(const z of [1,1.26,1.63,2.1]){
      const u=b.w/chart.artWidth/z,v=b.h/chart.artHeight/z;
      // Try both the original centre and off-grid alternatives close to
      // the edge. Restrict over-zooming on the lead subject.
      const ideal=[1.06,1.22,1.45,1.79][Math.min(3,rank)];
      const size=Math.pow(z-ideal,2)*.58;
      for(let iy=-1;iy<=21;iy++)for(let ix=-1;ix<=21;ix++){
        const x=fit(ix<0?cx:u/2+ix*(1-u)/21,u/2,1-u/2);
        const y=fit(iy<0?cy:v/2+iy*(1-v)/21,v/2,1-v/2);
        const edge=.52*score(x,y,u,v)+.48*score(x,y,u*.54,v*.54);
        const distance=(cx-x)**2+(cy-y)**2;
        let repeat=0;
        for(const [a,d] of prior)repeat+=Math.max(0,.25-((x-a)**2+(y-d)**2)*7);
        const value=Math.log(.145+Math.max(0,edge))-.73*distance-repeat-size;
        if(value>best){best=value;choice=[x,y,z,u,v]}
      }
    }
    const [x,y,z,u,v]=choice;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const radius=Math.max(Math.abs((i+.5)/w-x)/u,Math.abs((j+.5)/h-y)/v);
      const k=j*w+i;
      used[k]=Math.max(used[k],fit(2.1-3.1*radius,0,1));
    }
    points[b.i]=[Math.round(x*100)/100,Math.round(y*100)/100,z];
    prior.push([x,y]);
  }
  return points;
}
