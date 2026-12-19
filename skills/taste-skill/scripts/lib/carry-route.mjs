// Plan once when the layout changes. The path consists of straight segments
// in centre X, centre Y and width. Its edges therefore also travel in straight
// lines. Check the entire sweep of each segment, including the turn between
// samples. An obstructed layout keeps its two complete stills.
import './help.mjs';

export function sweep(from,to,aspect,width,boxes) {
  const valid=p=>[p.x,p.y,p.w].every(Number.isFinite)&&p.w>0&&p.x>=p.w/2-.01&&p.x+p.w/2<=width+.01;
  if(!valid(from)||!valid(to)||!Number.isFinite(width)||!Number.isFinite(aspect)||aspect<=0||
    to.y-from.y<24||boxes.length>12)return null;
  const half=aspect/2, travel=to.y-from.y;
  const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,w:a.w+(b.w-a.w)*t});
  const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,(a.w-b.w)*Math.max(1.8,aspect));

  // The box is hit only when all four edges overlap at the same time.
  function clear(a,b) {
    for(const z of walls){
      let lo=0,hi=1;
      function overlaps(p,q){
        if(p<=0&&q<=0)return false;
        if(p<=0)lo=Math.max(lo,p/(p-q));
        if(q<=0)hi=Math.min(hi,p/(p-q));
        return lo<hi;
      }
      if(overlaps(a.y+a.w*half-z.t,b.y+b.w*half-z.t)&&
        overlaps(z.b-a.y+a.w*half,z.b-b.y+b.w*half)&&
        overlaps(a.x+a.w/2-z.l,b.x+b.w/2-z.l)&&
        overlaps(z.r-a.x+a.w/2,z.r-b.x+b.w/2))return false;
    }
    return true;
  }
  let walls=boxes;
  if(!clear(from,from)||!clear(to,to))return null;

  function find(){
    if(clear(from,to))return [from,to];
    const heights=new Set([1]);
    for(let i=1;i<12;i++)heights.add(i/12);
    for(const z of walls){
      for(const size of [1,.56])for(const sign of [-1,1]){
        const edge=p=>p.y+sign*p.w*size*half;
        const t=((sign===1?z.t-1:z.b+1)-edge(from))/(edge(to)-edge(from));
        if(t>0&&t<1)heights.add(t);
      }
    }
    let starts=[{...from,cost:0}];
    for(const t of [...heights].sort((a,b)=>a-b)){
      const aim=lerp(from,to,t),y=aim.y;
      const next=[];
      for(const scale of t===1?[1]:[1,.86,.72,.56]){
        const w=aim.w*scale;
        if(scale<1&&w<64)continue;
        const xs=new Set([aim.x]);
        if(t!==1)for(const z of walls){
          if(y+w*half+width*.6<z.t||y-w*half-width*.6>z.b)continue;
          xs.add(z.l-w/2-1);xs.add(z.r+w/2+1);
        }
        for(const x of xs){
          const p={x,y,w,cost:Infinity};
          if(!valid(p)||!clear(p,p))continue;
          for(const a of starts){
            const cost=a.cost+length(a,p)+(y-a.y)*((1-scale)*.59+.14*Math.abs(x-aim.x)/width);
            if(cost<p.cost&&clear(a,p)){p.cost=cost;p.prev=a}
          }
          if(p.prev)next.push(p);
        }
      }
      if(!next.length)return null;
      starts=next;
    }
    const route=[];
    for(let p=starts[0];p;p=p.prev)route.unshift({x:p.x,y:p.y,w:p.w});
    return route;
  }

  let path;
  if(clear(from,to))path=[from,to];
  else{
    // Leave room to round bends without cutting across a label.
    const extra=Math.min(width*.05,travel*.033);
    const room=(p,z)=>Math.max(0,z.t-p.y-p.w*half,p.y-p.w*half-z.b,z.l-p.x-p.w/2,p.x-p.w/2-z.r);
    walls=boxes.map(z=>{
      const g=Math.min(extra,.78*room(from,z),.78*room(to,z));
      return {l:z.l-g,r:z.r+g,t:z.t-g,b:z.b+g};
    });
    path=find();
    walls=boxes;
    path??=find();
  }
  if(!path)return null;
  // Use two moving averages along the real distance travelled. Reduce
  // the radius until every new chord clears every protected rectangle.
  function parameterize(nodes){
    let d=0;
    const times=nodes.map((p,i)=>i?d+=length(nodes[i-1],p):0);
    return t=>{
      if(!(t>0))return from;
      if(t>=1)return to;
      const at=d*t;
      let i=1;
      while(i<times.length-1&&times[i]<at)i++;
      return lerp(nodes[i-1],nodes[i],(at-times[i-1])/(times[i]-times[i-1]));
    };
  }
  if(path.length>2){
    const sample=parameterize(path);
    const raw=Array.from({length:97},(_,i)=>sample(i/96));
    for(const radius of [11,9,7,5,4,3,2,1]){
      const soften=(p,i,row)=>{
        const n=Math.min(radius,i,96-i);
        for(let j=1;j<=n;j++)p=lerp(p,lerp(row[i-j],row[i+j],.5),2/(2*j+1));
        return p;
      };
      const curve=raw.map(soften).map(soften);
      if(curve.every((p,i)=>!i||clear(curve[i-1],p))){path=curve;break}
    }
  }
  // Arc length prevents a sudden sideways jump around a tall caption.
  const at=parameterize(path);
  return t=>{
    t=Math.min(1,Math.max(0,t));
    return at(t*(1+.58*(1-t)*(2*t-1)));
  };
}
