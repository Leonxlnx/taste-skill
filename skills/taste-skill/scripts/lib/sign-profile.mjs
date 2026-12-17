// An optional top contour in units of one capital. The baseline stays put.
import './help.mjs';

export function signProfile(){
  function parse(value){
    if(value===undefined)return;
    const points=typeof value==='string'&&/^\d{2,3}(,\d{2,3}){1,8}$/.test(value)&&value.split(',').map(Number);
    if(!points||points.some(n=>n<72||n>144))throw Error('Use 2 to 9 comma-separated heights from 72 to 144.');
    return points.some(n=>n!==100)?points:undefined;
  }
  // Match slopes across knots without turning between two rising points.
  function shape(points){
    const count=points.length-1;
    const tangent=points.map((n,i)=>{
      const a=n-points[i-1],b=points[i+1]-n;
      if(!i)return b;
      if(i===count)return a;
      return a*b>0?2*a*b/(a+b):0;
    });
    return f=>{
      const i=Math.min(count-1,Math.floor(f)),t=f-i,u=1-t;
      const h=points[i]+(3-2*t)*t*t*(points[i+1]-points[i])+u*t*(u*tangent[i]-t*tangent[i+1]);
      return h;
    };
  }

  function setProfile(run,points,stroke,slope,contour,edges) {
    const count=points.length-1,mean=points.reduce((s,n)=>s+n,0)/points.length;
    const start=Math.min(...run.map(g=>g.x+g.x0));
    const width=Math.max(...run.map(g=>g.u+g.x0))-start;
    const gain=Math.min(1,.54*width/count/Math.max(1,...points.slice(1).map((n,i)=>Math.abs(n-points[i]))));
    const round=x=>Math.round(x*100)/100;
    const spline=shape(points);
    const height=x=>mean+gain*(spline(Math.max(0,Math.min(count,(x-start)/width*count)))-mean);
    function path(d,shift) {
      // All parts share a continuous vertical map. The two sides of an
      // opening, and the two ends of a shared post, see the same local height.
      const warp=(x,y)=>y+Math.max(0,Math.min(1,1-y/100))*(100-height(x+shift));
      let out='',x=0,y=0,m=0,n=0;
      for(const [,cmd,coords]of d.matchAll(/([MLHVQCZ])([.0-9\- ]*)/g)){
        const [a,b,c,e,f,g]=coords.trim().split(/ +/).map(Number);
        if(cmd==='M'){x=m=a;y=n=b;out+='M'+x+' '+round(warp(x,y));continue}
        const curve=cmd==='C',arc=cmd==='Q';
        const u=curve?f:arc?c:cmd==='V'?x:cmd==='Z'?m:a,v=curve?g:arc?e:cmd==='H'?y:cmd==='V'?a:cmd==='Z'?n:b;
        const at=(t,a,b,c,e)=>{
          const s=1-t;
          return curve?s**3*a+3*s*s*t*b+3*s*t*t*c+t**3*e:arc?s*s*a+2*s*t*b+t*t*e:s*a+t*e;
        };
        function sample(t){
          const q=at(t,x,a,c,u);
          return [q,warp(q,at(t,y,b,e,v))];
        }
        // Fit a cubic through both ends and both thirds, subdividing
      // curved edges when the new outline drifts by over .16 cap units.
      function slice(i,j,left,right,depth){
          const w=j-i,third=sample(i+w/3),two=sample(i+2*w/3);
          const mid=(k,reverse)=>((reverse?two:third)[k]*54-27*(reverse?third:two)[k]-15*(reverse?right:left)[k]+6*(reverse?left:right)[k])/18;
          const cy=mid(1,false),dy=mid(1,true);
          const error=t=>Math.abs(sample(i+t*w)[1]-((1-t)**3*left[1]+3*t*(1-t)**2*cy+3*t*t*(1-t)*dy+t**3*right[1]));
          if(depth<3&&Math.max(error(.2),error(.5),error(.8))>.16){
            const k=(i+j)/2,middle=sample(k);
            slice(i,k,left,middle,depth+1);
            slice(k,j,middle,right,depth+1);
          }else out+='C'+[mid(0,false),cy,mid(0,true),dy,...right].map(round).join(' ');
        }
        if(!arc&&!curve&&(x===u||y===100&&v===100)) {
          if(cmd!=='Z')out+='L'+u+' '+round(warp(u,v));
        }else slice(0,1,sample(0),sample(1),0);
        if(cmd==='Z')out+='Z';
        x=u;y=v;
      }
      return out;
    }
    let previous,shift=0;
    for(const g of run){
      g.d=path(g.d,g.x0);
      const ink=contour(g.d,stroke/2);
      g.extra=g.extra.replace(/translate\(([\d.\-]+) 0\)" d="([^"]+)"/,(_,offset,d)=>{
        const extra=path(d,g.x0+Number(offset)),e=contour(extra);
        for(let j=0;j<ink.l.length;j++){
          ink.l[j]=Math.min(ink.l[j],e.l[j]+Number(offset));
          ink.rt[j]=Math.max(ink.rt[j],e.rt[j]+Number(offset));
        }
        return 'translate('+offset+' 0)" d="'+extra+'"';
      });
      // The stems get closer on a steep descent. Reopen narrow gaps after
      // drawing. A paired A and U must continue to share the same stem.
      if(previous&&!g.link){
        let dx=-Infinity;
        const gap=stroke?5.8:4.7;
        for(let j=0;j<ink.l.length;j++){
          if(!Number.isFinite(ink.l[j]))continue;
          for(let k=-4;k<=4;k++){
            const d=previous.rt[j+k]-ink.l[j]+Math.sqrt(gap*gap-k*k);
            if(d>dx)dx=d;
          }
        }
        shift=Math.max(shift,round(previous.x0+dx-g.x0));
      }
      g.x0=round(g.x0+shift);
      g.l=ink.l;g.rt=ink.rt;g.outer=edges(ink,slope);
      previous=g;
    }
  }
  return {parse,setProfile,shape};
}
