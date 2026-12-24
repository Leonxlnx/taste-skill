// Make a closed pair of moulds from the actual font coverage. The relief
// solver supplies the crown. Distances locate the rim independently of it.
import '../../scripts/lib/help.mjs';
import {imprint,surface} from '../../scripts/lib/cast-shape.mjs'
import {field} from '../contours/contour.mjs'

const {sin,cos,hypot,sqrt,min,max,floor,ceil,round}=Math
const tool=surface()
const clip=x=>max(0,min(1,x))
const ramp=x=>clip(x)**2*(3-2*clip(x))
export function blank(title,scale=620,face='Anybody',weight=820,spacing=8){
  return imprint({title,weight,tracking:spacing,width:scale,round:56,depth:100},'"'+face+'"',tool.blur)
}
export function pattern(mask){
  const {w,h,alpha,px}=mask
  if(!Number.isInteger(w)||!Number.isInteger(h)||w<20||h<20||w*h>1600000||
    !Number.isFinite(px)||px<10||px>2000||alpha?.length!==w*h||
    !Number.isFinite(mask.depth)||mask.depth<=0)throw Error('Use a smaller, solid shape with space at the edges.')
  let area=0,crossings=0
  for(let i=0;i<alpha.length;i++){
    const a=alpha[i],x=i%w,y=floor(i/w)
    if(!(a>=0&&a<=1)||a&&(x<5||x>=w-5||y<5||y>=h-5))throw Error('Keep five clear pixels around the shape.')
    if(a>=.5)area++
    if((a>=.5)!==(alpha[i-1]>=.5))crossings++
    if((a>=.5)!==(alpha[i-w]>=.5))crossings++
  }
  if(area<40||crossings>60000)throw Error('Use a clear silhouette with solid strokes.')
  const {u,peak}=tool.relief(mask)
  const data=new Uint8Array(alpha.length*4)
  for(let i=0;i<alpha.length;i++)data[4*i+3]=round(alpha[i]*255)
  const edge=field({width:w,height:h,data})
  // Filter only subpixel sampling noise, preserving the counters.
  tool.blur(edge,w,h,max(1,round(px*.00095)))
  let extent=0
  for(let i=0;i<edge.length;i++)if(edge[i]<-extent)extent=-edge[i]
  if(!(peak>0&&extent>.58))throw Error('The shape needs thicker strokes.')
  return {w,h,u,px,edge,peak,extent}
}
export function solid(input,{cut='cast',weight=1,sample=2.5}={}){
  const {w,h,px,u,edge,peak,extent}=input
  if(!['cast','press','record','foil'].includes(cut)||!Number.isFinite(weight)||weight<.2||weight>2||
    !Number.isFinite(sample)||sample<.5||sample>10)throw Error('Check the cut and sample spacing.')
  const unit=2/(h-18),thickness=min(.173*px,extent*1.35)
  const radius=max(3.2,min(px*.037,extent*.39))
  const step=max(sqrt(w*h/210000),min(sample,max(1.1,radius*.35)))
  const cols=ceil((w-4)/step)+1,rows=ceil((h-4)/step)+1
  const cap=cols*rows
  const front=new Int32Array(cap).fill(-1)
  const level=new Float32Array(cap)
  const edges=new Map()
  const coord=[],normal=[],tri=[],wall=[],ao=[],dist=[]
  const x=i=>2.072+i%cols*(w-5)/(cols-1)
  const y=i=>2.13+floor(i/cols)*(h-5)/(rows-1)
  const get=(a,i,j)=>{
    i=max(0,min(i,w-1.00001));j=max(0,min(j,h-1.00001))
    const start=floor(i),row=floor(j),fx=i-start,fy=j-row,offset=start+w*row
    const top=a[offset]+fx*(a[offset+1]-a[offset])
    const lower=a[offset+w]+fx*(a[offset+w+1]-a[offset+w])
    return top+fy*(lower-top)
  }
  for(let i=0;i<cap;i++){
    // Resolve samples exactly on the contour toward the exterior.
    const d=get(edge,x(i),y(i))
    level[i]=d<0?min(-.0008,d):max(.0008,d)
  }
  const isCast=cut==='cast',press=cut==='press',rib=cut==='record'
  const flat=press||rib
  const slope=max(1.35,min(px*.005,4.8))
  const lip=flat?radius*(press?1:.72):radius*.98
  const side=thickness*(flat?.56:isCast?.15:.07)*weight
  // Small lateral thickness at the lip keeps a visible edge on foil.
  const ply=(tx,ty,d,outer)=>{
    const i=coord.length/3
    let ux=get(edge,tx+slope,ty)-get(edge,tx-slope,ty)
    let uy=get(edge,tx,ty+slope)-get(edge,tx,ty-slope)
    const len=max(.01,hypot(ux,uy));ux/=len;uy/=len
    const f=clip(d/lip),q=1-f,c=sqrt(1-q*q)
    const force=get(u,tx,ty)
    const gauss=max(0,force/peak)
    const cx=(get(u,tx-slope,ty)-get(u,tx+slope,ty))/(2*slope)
    const cy=(get(u,tx,ty-slope)-get(u,tx,ty+slope))/(2*slope)
    dist[i/2]=d
    let height=0,mx=0,my=0,mz=1
    if(outer){ mx=ux;my=uy;mz=0 }
    else if(flat){
      const warp=(press?.038:.065)
      height=lip*c+force*warp*f
      mx=q*ux+c*cx*warp;my=q*uy+c*cy*warp;mz=c
      if(rib){
        const freq=2*Math.PI/(.081*px)
        const arg=d*freq
        const rise=.007*px
        const end=ramp((extent-d)/lip),start=ramp((d-lip*.7)/lip)
        const t=start*end
        height+=rise*(1+cos(arg))*t
        const wave=-sin(arg)*rise*freq*t
        mx+=wave*ux;my+=wave*uy
      }
    }else{
      const k=isCast?.96:1.28
      // Continue squared pressure to zero at the true edge. This keeps
      // the surface tangent all the way around the rim, including holes.
      const band=max(2.4,min(extent*.32,px*.021))
      let face=force
      mx=k*cx;my=k*cy
      if(d<band){
        const xi=max(1+slope,min(w-slope-2,tx-ux*(band-d)))
        const yi=max(1+slope,min(h-slope-2,ty-uy*(band-d)))
        const F=get(u,xi,yi)
        const a=(get(u,xi-slope,yi)-get(u,xi+slope,yi))/(2*slope)
        const b=(get(u,xi,yi-slope)-get(u,xi,yi+slope))/(2*slope)
        const N=a*ux+b*uy,T=b*ux-a*uy
        const t=clip(d/band)
        const c=max(-.9,min(.96,2*N*band/max(.2,F)-1))
        const section=sqrt(t*(1+c*(t-1)))
        face=section*F
        const g=.5*F*(1+c*(2*t-1))/band
        mx=(ux*g-uy*T*t)*k
        my=(uy*g+ux*T*t)*k
        mz=section
      }
      height=face*k
      if(!isCast){
        const ax=8.6/px,ay=13.2/px
        const diamond=tx*ax-ty*ay
        const depth=sin(diamond)*.019*face
        height+=depth
        mx-=cos(diamond)*.019*face*ax*mz
        my+=cos(diamond)*.019*face*ay*mz
      }
    }
    const nx=mx*weight,ny=my*weight
    const m=1/max(.0001,hypot(nx,ny,mz))
    const X=(tx-w*.5)*unit,Y=(ty-h*.5)*unit,Z=(height*weight+side)*unit
    coord.push(X,Y,Z,X,Y,-Z);normal.push(nx*m,ny*m,mz*m,nx*m,ny*m,-mz*m)
    const value=outer?.78:.8+min(.2,gauss*.26)
    ao.push(value,value)
    return i
  }
  function inside(i){
    if(front[i]!==-1)return front[i]
    return front[i]=ply(x(i),y(i),-level[i],false)
  }
  const between=(i,j)=>{
    if(i>j)[i,j]=[j,i]
    const key=i+cap*j
    if(edges.has(key))return edges.get(key)
    const f=level[i]/(level[i]-level[j])
    const tx=x(i)+(x(j)-x(i))*f,ty=y(i)+(y(j)-y(i))*f
    const p=ply(tx,ty,0,true)
    edges.set(key,p)
    return p
  }
  function triangle(a,b,c){tri.push(a,b,c,a+1,c+1,b+1)}
  // One extra ring close to the seam. Split both sides of each interior
  // edge at precisely the same vertex. Mid-letter facets stay economical.
  const bridges=new Map()
  function split(outside,inner){
    const key=outside*(cap*8+2)+inner
    if(bridges.has(key))return bridges.get(key)
    const t=.256
    const mix=k=>coord[3*outside+k]*(1-t)+coord[3*inner+k]*t
    const point=ply(mix(0)/unit+w*.5,mix(1)/unit+h*.5,dist[inner/2]*t,false)
    bridges.set(key,point)
    return point
  }
  function seam(a,b,c,one){
    const p=one?split(b,a):split(a,b),q=one?split(c,a):split(a,c)
    triangle(a,p,q);triangle(p,b,c);triangle(p,c,q)
  }
  const facet=(a,b,c)=>{
    const ia=level[a]<0,ib=level[b]<0,ic=level[c]<0
    if(ia&&ib&&ic){triangle(inside(a),inside(b),inside(c));return}
    if(!ia&&!ib&&!ic)return
    const one=Number(ia)+Number(ib)+Number(ic)===1
    if(ib===one&&ia!==one){const t=a;a=b;b=c;c=t}
    else if(ic===one&&ia!==one){const t=c;c=b;b=a;a=t}
    const p=between(a,b),q=between(a,c)
    if(one){
      seam(inside(a),p,q,true)
      wall.push(p,q)
    }else{
      // Take the diagonal to the corner nearer the boundary. The other
      // split can turn a steep bevel against the smooth shading normal.
      if(level[b]<level[c]){seam(p,inside(b),inside(c),false);seam(inside(c),q,p,true)}
      else{seam(q,inside(b),inside(c),false);seam(inside(b),q,p,true)}
      wall.push(q,p)
    }
  }
  for(let j=1;j<rows;j++)for(let i=1;i<cols;i++){
    const p=j*cols+i
    if((i+j)%2===0){facet(p-cols-1,p-cols,p);facet(p-cols-1,p,p-1)}
    else{facet(p-cols-1,p-cols,p-1);facet(p-1,p-cols,p)}
  }
  for(let i=0;i<wall.length;i+=2){
    const a=wall[i],b=wall[i+1]
    tri.push(b,a,a+1,b,a+1,b+1)
  }
  // A finite difference is deliberately wider than the triangulation. At
  // a notch or very fine serif it can sample the opposite lip. Restrict
  // only offending slopes using the actual faces and mirror the back.
  // Depth scales Z and inversely scales the Z normal. Test the deepest
  // setting. Thinner letters give the positive Z term more weight.
  function crease(){
    let changed=false
    const frontEnd=tri.length-wall.length*3
    for(let i=0;i<tri.length;i+=6){
      const a=3*tri[i],b=3*tri[i+1],c=3*tri[i+2]
      const x=coord[b]-coord[a],y=coord[b+1]-coord[a+1],z=coord[b+2]-coord[a+2]
      const u=coord[c]-coord[a],v=coord[c+1]-coord[a+1],l=coord[c+2]-coord[a+2]
      const A=y*l-z*v,B=z*u-x*l,C=(x*v-y*u)/(2.2*2.2)
      for(let j=0;j<(i<frontEnd?3:2);j++){
        const s=3*tri[i+j],p=normal[s],q=normal[s+1],r=normal[s+2]
        const d=A*p+B*q+C*r
        if(d>=0)continue
        const L=A*A+B*B+(r?C*C:0)
        if(L<1e-22)continue
        const k=(.012*sqrt(L)-d)/L
        const nx=p+k*A,ny=q+k*B,nz=r?r+k*C:0
        const m=1/max(.000001,hypot(nx,ny,nz))
        normal[s]=normal[s+3]=nx*m
        normal[s+1]=normal[s+4]=ny*m
        normal[s+2]=nz*m;normal[s+5]=-nz*m
        changed=true
      }
    }
    return changed
  }
  for(let pass=0;pass<3;pass++)if(!crease())break
  // Estimate the amount of studio light reaching the narrow counters.
  // A small contact shadow helps the deep walls read on a light ground.
  for(let i=0;i<ao.length;i+=2){
    const k=3*i
    if(normal[k+2]>.93)continue
    const n=max(.001,hypot(normal[k],normal[k+1]))
    const dx=normal[k]/n,dy=normal[k+1]/n
    const tx=coord[k]/unit+w*.5,ty=coord[k+1]/unit+h*.5
    let shadow=0
    for(const angle of [-.79,0,.79]){
      const ax=dx*cos(angle)+dy*sin(angle),ay=dy*cos(angle)-dx*sin(angle)
      let far=0
      for(let d=.028*px;d<.48*px;d*=1.52){
        const kx=tx+d*ax,ky=ty+d*ay
        if(kx<1||kx>w-2||ky<1||ky>h-2)break
        const p=get(edge,kx,ky)
        if(p<0)far=max(far,-p/(d-p))
      }
      shadow+=far
    }
    const damp=.38*(1-normal[k+2]**2)*shadow
    ao[i]=ao[i+1]=ao[i]*(1-min(.85,damp))
  }
  if(tri.length<3)throw Error('No visible mark')
  return {coord:new Float32Array(coord),normal:new Float32Array(normal),ao:new Float32Array(ao),tri:new Uint32Array(tri),ratio:(w-18)/(h-18),wall:wall.length/2}
}
