// Register two views of a still plane. All measurements are source pixels.
// The image elements keep their original pixels. Only the CSS projection changes.
const point=(p,w,h)=>p.length===2&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&p[0]>=0&&p[0]<=w&&p[1]>=0&&p[1]<=h
const size=p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&n>=.01&&n<=1e7)
const corners=(w,h)=>[[0,0],[w,0],[w,h],[0,h]]
const project=([a,b,c,d,e,f,g,h,i],[x,y])=>{
  const z=g*x+h*y+i
  if(z<=1e-6)throw Error('The fitted view crosses the camera plane.')
  return [(a*x+b*y+c)/z,(d*x+e*y+f)/z]
}
// Solve in unit coordinates. Fit all landmarks so a single misplaced point
// shows up as disagreement, instead of anchoring a whole image to it.
function fit(rows){
  const n=8
  const p=Array.from({length:n},(_,i)=>Array.from({length:n+1},(_,j)=>rows.reduce((s,r)=>s+r[i]*r[j],0)))
  for(let i=0;i<n;i++){
    let k=i
    for(let j=i+1;j<n;j++)if(Math.abs(p[j][i])>Math.abs(p[k][i]))k=j
    const scale=p[k][i]
    if(Math.abs(scale)<1e-9*rows.length)throw Error('Spread the points across the shared plane.')
    const pivot=p[k].map(x=>x/scale)
    p[k]=p[i]
    p[i]=pivot
    for(let j=0;j<n;j++)if(i!==j){
      const f=p[j][i]
      for(let m=i;m<=n;m++)p[j][m]-=pivot[m]*f
    }
  }
  return p.map(r=>r[n])
}
function matrix([a,b,c,d,e,f,g,h,i],s,x,y){
  return [a*s+x*g,d*s+y*g,0,g,b*s+x*h,e*s+y*h,0,h,0,0,1,0,c*s+x*i,f*s+y*i,0,i]
}
export function registerPair({base,second,points,limit=.006}={}){
  if(!size(base)||!size(second))throw Error('Supply the two original image sizes.')
  if(!Array.isArray(points)||points.length<5||points.length>128)
    throw Error('Use 5 to 128 landmarks including at least one away from the edges.')
  if(!Number.isFinite(limit)||limit<=0||limit>.05)throw Error('Set a positive error limit up to 5% of the shorter side.')
  const [w,h]=base,[sw,sh]=second
  const rows=[],unique=[new Set(),new Set()]
  for(const p of points){
    if(!Array.isArray(p)||p.length!==4||!point(p.slice(0,2),w,h)||!point(p.slice(2),sw,sh))
      throw Error('Each point contains x and y in the base, then x and y in the second view.')
    unique[0].add(p[0]+','+p[1])
    unique[1].add(p[2]+','+p[3])
    const u=p[0]/w,v=p[1]/h,x=p[2]/sw,y=p[3]/sh
    rows.push([x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v])
  }
  if(unique.some(q=>q.size!==points.length))throw Error('Use distinct landmarks in both views.')
  const [a,b,c,d,e,f,g,i]=fit(rows)
  const m=[a*w/sw,b*w/sh,c*w,d*h/sw,e*h/sh,f*h,g/sw,i/sh,1]
  const bounds=[corners(w,h),corners(sw,sh).map(p=>project(m,p))]
  for(let k=0;k<4;k++){
    const [x,y]=bounds[1][k],[u,v]=bounds[1][(k+1)%4],[i,j]=bounds[1][(k+2)%4]
    if((u-x)*(j-y)-(v-y)*(i-x)<=1e-6)throw Error('Use two views in the same orientation. Check the point order.')
  }
  const errors=points.map(([x,y,u,v])=>{
    const [X,Y]=project(m,[u,v])
    return Math.hypot(X-x,Y-y)
  })
  const error=Math.max(...errors)
  if(!Number.isFinite(error)||error>limit*Math.min(w,h))throw Error('The views do not agree. Check landmarks or keep the photographs separate.')
  function frame(width,height,{focus=[.5,.5],zoom=1}={}){
    if(!size([width,height])||!Array.isArray(focus)||!point(focus,1,1)||!Number.isFinite(zoom)||zoom<1||zoom>1000)
      throw Error('Use a positive viewport, a focus within the base and zoom of at least one.')
    const cx=w*focus[0],cy=h*focus[1]
    let s=0
    // Keep an entire rectangle around the focus inside every image edge.
    for(const q of bounds)for(let k=0;k<4;k++){
      const [x,y]=q[k],dx=q[(k+1)%4][0]-x,dy=q[(k+1)%4][1]-y
      const area=dx*(cy-y)-dy*(cx-x)
      if(area<=1e-6)throw Error('Put the focus inside both views. Check orientation and point order.')
      s=Math.max(s,(Math.abs(dx)*(height/2+1)+Math.abs(dy)*(width/2+1))/area)
    }
    s*=zoom
    if(!Number.isFinite(s)||s>1e6)throw Error('Move the focus away from the boundary of the overlap.')
    const x=width/2-s*cx,y=height/2-s*cy
    const layer=(w,h,data)=>({width:w+'px',height:h+'px',transformOrigin:'0 0',transform:'matrix3d('+data.join(',')+')'})
    return {base:layer(w,h,matrix([1,0,0,0,1,0,0,0,1],s,x,y)),second:layer(sw,sh,matrix(m,s,x,y)),error:error*s}
  }
  return {error,errors,frame}
}
