// Distances in mask pixels. Negative inside. Store the closest actual
// half-coverage crossing, so diagonal and rounded edges don't grow square.
export function field({width:w,height:h,data}) {
  const size=w*h
  if(!Number.isInteger(w)||!Number.isInteger(h)||w<2||h<2||size>2400000||!(ArrayBuffer.isView(data)&&data.BYTES_PER_ELEMENT===1&&data.length===4*size))
    throw new RangeError('Expected RGBA pixels with at most 2.4 megapixels')
  const near=new Float32Array(size).fill(Infinity)
  const X=new Float32Array(size)
  const Y=new Float32Array(size)
  const ink=i=>data[4*i+3]
  function offer(i,x,y,cx,cy){
    const d=(x-cx)*(x-cx)+(y-cy)*(y-cy)
    if(d<near[i]){
      near[i]=d
      X[i]=cx
      Y[i]=cy
    }
  }
  function edge(i,j,x,y,dx,dy){
    const a=ink(i)
    const b=ink(j)
    if((a>=128)===(b>=128))return
    const t=(127.5-a)/(b-a)
    const cx=x+t*dx
    const cy=y+t*dy
    offer(i,x,y,cx,cy)
    offer(j,x+dx,y+dy,cx,cy)
  }
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
    if(x+1<w)edge(i,i+1,x,y,1,0)
    if(y+1<h)edge(i,i+w,x,y,0,1)
  }
  const spread=(i,j,x,y)=>{
    if(near[j]<near[i])offer(i,x,y,X[j],Y[j])
  }
  for(const d of [1,-1]){
    for(let y=d===1?0:h-1;y<h&&y>=0;y+=d){
      const row=w*y
      if(y-d>=0 && y-d<h){
        for(let x=0;x<w;x++){
          const i=row+x
          const j=i-d*w
          spread(i,j,x,y)
          if(x>0)spread(i,j-1,x,y)
          if(x+1<w)spread(i,j+1,x,y)
        }
      }
      for(let x=1;x<w;x++)spread(row+x,row+x-1,x,y)
      for(let x=w-2;x>=0;x--)spread(row+x,row+x+1,x,y)
    }
  }
  for(let i=0;i<size;i++)near[i]=Math.sqrt(near[i])*(ink(i)>=128?-1:1)
  return near
}

// Traverse each cell once. An edge ID belongs to both cells that share it.
// Output closed contours, leaving out open lines running off the mask.
export function lines(mask,offsets){
  const grid=field(mask)
  const {width:w,height:h}=mask
  if(!Array.isArray(offsets)||offsets.length<1||offsets.length>64||
     offsets.some((t,k)=>!Number.isFinite(t)||(k&&t<=offsets[k-1])))
    throw new RangeError('Use one to 64 increasing distances')
  const cells=offsets.map(()=>[])
  let remaining=600000
  const gap=offsets.at(-1)-offsets[0]
  for(let y=0;y<h-1;y++)for(let x=0,j=y*w;x<w-1;x++,j++){
    const a=grid[j],b=grid[j+1],c=grid[j+w+1],d=grid[j+w]
    const lo=Math.min(a,b,c,d)
    const hi=Math.max(a,b,c,d)
    if(hi<=offsets[0]||lo>offsets.at(-1)||hi===lo)continue
    let k=gap?Math.min(offsets.length-1,Math.max(0,Math.floor((lo-offsets[0])*(offsets.length-1)/gap))):0
    while(k>0&&offsets[k-1]>=lo)k--
    for(;k<offsets.length&&offsets[k]<hi;k++){
      const t=offsets[k]
      if(t<lo)continue
      cells[k].push(j)
      if(--remaining<0)throw new RangeError('Mask too complex. Reduce resolution, texture or distances.')
    }
  }
  // An edge starts at the top or left corner of one pixel. Store the next
  // edge and an interpolant. Clear visited links while walking each loop.
  const link=new Int32Array(2*w*h).fill(-1)
  const point=new Float32Array(link.length)
  return cells.map((active,k)=>{
    const t=offsets[k]
    const starts=[]
    for(const j of active){
      const a=grid[j],b=grid[j+1],c=grid[j+w+1],d=grid[j+w]
      const p=a<=t,q=b<=t,r=c<=t,s=d<=t
      const top=j*2,right=top+3,bottom=top+w*2,left=top+1
      const multi=p===r&&q===s
      const center=(a+b+c+d)*.25<=t
      if(p&&!q){
        starts.push(top)
        point[top]=(t-a)/(b-a)
        link[top]=multi?(center?right:left):r?right:s?bottom:left
      }
      if(q&&!r){
        starts.push(right)
        point[right]=(t-b)/(c-b)
        link[right]=multi?(center?bottom:top):s?bottom:p?left:top
      }
      if(r&&!s){
        starts.push(bottom)
        point[bottom]=(t-d)/(c-d)
        link[bottom]=multi?(center?left:right):p?left:q?top:right
      }
      if(s&&!p){
        starts.push(left)
        point[left]=(t-a)/(d-a)
        link[left]=multi?(center?top:bottom):q?top:r?right:bottom
      }
    }
    const loops=[]
    for(const start of starts){
      if(link[start]<0)continue
      const loop=[]
      let current=start
      while(link[current]>=0){
        const j=current>>1,delta=point[current]
        loop.push(j%w+.5+(current%2?0:delta),Math.floor(j/w)+.5+(current%2?delta:0))
        const next=link[current]
        link[current]=-1
        current=next
      }
      if(start===current&&loop.length>=6)loops.push(new Float32Array(loop))
    }
    return loops
  })
}

// Render a local font once, after it loads. Distances are fractions of the
// visible ink height. The result is portable JSON with outline paths only.
export function lettering(word,options={}){
  const {
    family='sans-serif',weight=700,tracking=0,steps=24,reach=.38,
    resolution=900,spacing=1
  }=options
  if(typeof word!=='string'||!word.trim()||word.length>90||/[\r\n]/.test(word))
    throw new TypeError('Expected one short line')
  if(![reach,weight,resolution,spacing,tracking].every(Number.isFinite)||
     !Number.isInteger(steps)||steps<1||steps>63||
     !(reach>0&&reach<=2)||!(spacing>=.35&&spacing<=3)||
     !(resolution>=128&&resolution<=1900)||Math.abs(tracking)>.75||
     typeof family!=='string'||!family.trim()||!(weight>=1&&weight<=1000))
    throw new RangeError('Check type, scale and contour settings')
  const paper=document.createElement('canvas')
  const ctx=paper.getContext('2d',{willReadFrequently:true})
  if(!ctx)throw new Error('Canvas 2D unavailable')
  function measure(em){
    ctx.font=weight+' '+em+'px '+family
    ctx.letterSpacing=(em*tracking)+'px'
    const {actualBoundingBoxAscent:a,actualBoundingBoxDescent:d,actualBoundingBoxLeft:l,actualBoundingBoxRight:r}=ctx.measureText(word)
    const w=Math.ceil(l+r),h=Math.ceil(a+d)
    if(!(w>=1&&h>=1))throw new Error('Type has no visible ink')
    const pad=Math.ceil(h*reach)+5
    return {w,h,pad,x:l+pad,y:a+pad}
  }
  const m=measure(256)
  const em=Math.max(2,Math.floor(256*Math.min(
    resolution/Math.max(m.w,m.h),
    1440/Math.sqrt((m.w+2*m.pad)*(m.h+2*m.pad)),
    3800/(m.w+2*m.pad)
  )))
  const {w,h,pad,x,y}=measure(em)
  paper.width=w+2*pad
  paper.height=h+2*pad
  measure(em)
  ctx.fillText(word,x,y)
  const mask=ctx.getImageData(0,0,paper.width,paper.height)
  const offsets=Array.from({length:steps+1},(_,i)=>Math.pow(i/steps,spacing)*h*reach)
  const paths=lines(mask,offsets).map(group=>group.map(toPath).join(''))
  if(!paths[0])throw Error('No closed outlines. Check the lettering and increase the resolution.')
  return {paths,offsets,width:w,height:h,pad}
}

// Subpixel smoothing before thinning. Keep changes in direction, discard
// dense samples on straight strokes. Use a stack to handle complex outlines.
function toPath(loop){
  const n=loop.length/2
  const p=new Float32Array(loop.length+2)
  for(let i=0;i<loop.length;i++)p[i]=n<10?loop[i]:
    .52*loop[i]+.24*(loop[(i+2)%loop.length]+loop[(i-2+loop.length)%loop.length])
  p[loop.length]=p[0]
  p[loop.length+1]=p[1]
  const last=n*2
  const list=[0,last]
  const take=new Uint8Array(n)
  take[0]=1
  let left=12*n
  while(list.length){
    const j=list.pop(),i=list.pop()
    const dx=p[j]-p[i],dy=p[j+1]-p[i+1],den=dx*dx+dy*dy
    let best=.18*.18,k=0
    for(let m=i+2;m<j;m+=2){
      const x=p[m]-p[i],y=p[m+1]-p[i+1]
      const along=den?Math.min(1,Math.max(0,(x*dx+y*dy)/den)):0
      const d=(x-dx*along)**2+(y-dy*along)**2
      if(d>best){best=d;k=m}
      if(--left<0){
        take.fill(1,i/2,j/2)
        k=0
        break
      }
    }
    if(!k)continue
    take[k/2]=1
    list.push(i,k,k,j)
  }
  let d=''
  for(let i=0;i<n;i++)if(take[i]){
    d+=(d?' ':'M')+Math.round(p[2*i]*10)/10+' '+Math.round(p[2*i+1]*10)/10
  }
  return d+'Z'
}

const shapes=new WeakMap()
export function plate(label,options={}){
  const set=typeof label==='string'?lettering(label,options):label
  if(shapes.has(set))return shapes.get(set)
  if(!set||!(set.width>0&&set.height>0)||!Array.isArray(set.paths)||!set.paths.length||
     set.paths.length<2||set.paths.length!==set.offsets?.length||set.paths.length>64)throw new TypeError('Expected exported outlines')
  const result={...set,paths:set.paths.map(d=>{
    if(typeof d!=='string'||/[^MZ0-9. ]/.test(d))throw new Error('Expected outline data')
    return new Path2D(d)
  })}
  shapes.set(set,result)
  return result
}

// Every pose uses the same lettering. No more distance calculations after
// export. Pressure may come from a hand, the scroll position or recorded audio.
export const styles=['bank','press','wake','hinge','column','trail','twist']
const fitted=new WeakMap()
const clip=(v,lo,hi)=>Math.max(lo,Math.min(hi,Number.isFinite(v)?v:lo))
function color(value){
  if(typeof value!=='string'||!/^#[0-9a-f]{6}$/i.test(value))throw new Error('Use six-digit hex colours')
  return value
}
function plan(art,w,h,options){
  const {style='bank',face='#151311',side='#5043e8',line='#f8f5ee',depth=1,turn=0,
    phase=0,pressure=()=>.5,lineWeight=1,margin=.035}=options
  if(!styles.includes(style))throw new RangeError('Choose a lettering style')
  if(!(w>0&&h>0&&Number.isFinite(w+h)))throw new RangeError('Check the drawing surface')
  for(const value of [face,side,line])color(value)
  const {height:H,width:W,offsets,pad}=art
  if(![H,W,pad].every(Number.isFinite)||H<=0||W<=0||!Array.isArray(offsets)||
      offsets.length<2||offsets.length>64||art.paths.length!==offsets.length||offsets.some(v=>!Number.isFinite(v)||v<0))
    throw new TypeError('Expected exported outlines')
  const n=offsets.length-1,span=W/H
  const layers=[]
  const stack=['column','trail','twist'].includes(style)
  const t=clip(turn,-1,1)
  const lift=clip(depth,0,1.35)
  const phaseAt=Number.isFinite(phase)?phase:0
  function pose(i,t,lift,wave,p){
    const u=i/n
    const v=(u-.5)*lift
    const bend=(.1*wave+.2*p)*u*lift
    let x=0,y=0,a=1,b=0,c=0,d=1,stroke=line,fill=i?side:face,weight=1
    switch(style){
      case 'bank':
        x=(-.5+t*.35)*v
        y=-.32*v+bend*.32
        a-=lift*u*.12
        b=-.1+.13*u*lift
        c=-.03-.1*u*lift
        break
      case 'press':
        x=(.25+.3*t)*v
        y=(.44-.14*t)*v+bend*.35
        b=-.072+.065*u*lift
        a-=.1*u*lift
        d=.96-.06*u*lift
        weight=.93+wave*.21
        break
      case 'wake':
        x=u*t*.09*lift
        y=bend*.17
        c=bend*.22
        fill=i?null:face
        stroke=i?line:face
        weight=1+(wave*.62+p*.6)*lift
        break
      case 'hinge':
        x=.17*v
        y=-.17*v+bend*.12
        c=(t*.22+.15)*lift*u
        d=.94-.05*u*lift
        weight=1+.38*wave
        break
      case 'column':
        x=(.5+t*.45)*v
        y=.65*v+bend*.26
        a-=.11*u*lift
        b=-.07+.078*u*lift
        c=.09-.084*u*lift
        d=.9+.1*u*lift
        break
      case 'trail':
        x=bend*.57+t*.21*v
        y=.8*v+bend*.45
        c=.53*u*lift
        b=.11*v
        stroke=i?line:face
        break
      case 'twist':
        x=(.42+t*.37)*v
        y=.78*v+bend*.6
        a-=.14*u*lift
        b=.44*v
        c=-.42*v
        d=.83
        fill=i?null:face
        stroke=i?line:face
        weight=.82+.4*u
        break
    }
    const ink=clip(weight,.13,2)*clip(lineWeight,.15,4)*.005
    return {slot:stack?0:i,fill,stroke,ink,a,b,c,d,x,y}
  }
  // Projection is affine in depth, lean and displacement. Bound the corners
  // of those intervals once. Text must stay still as a wave moves through it.
  if(!fitted.has(art))fitted.set(art,new Map())
  const cache=fitted.get(art)
  if(!cache.has(style)){
    let mx=0,my=0
    for(let i=0;i<=n;i++)for(const d of [0,1.35])for(const lean of [-1,1])for(const sign of [-1,1]){
      const poseAt=pose(i,lean,d,sign,sign*.5)
      const r=offsets[poseAt.slot]/H+.022
      const {x,y,a,b,c,d:sy}=poseAt
      mx=Math.max(mx,Math.abs(x)+Math.abs(a)*(span/2+r)+Math.abs(c)*(.5+r))
      my=Math.max(my,Math.abs(y)+Math.abs(b)*(span/2+r)+Math.abs(sy)*(.5+r))
    }
    cache.set(style,[2*mx,2*my])
  }
  for(let i=n;i>=0;i--){
    const u=i/n
    layers.push(pose(i,t,lift,Math.sin((u-phaseAt)*2*Math.PI),clip(pressure(u),0,1)-.5))
  }
  const [extentW,extentH]=cache.get(style)
  const scale=(1-2*clip(margin,0,.4))*Math.min(w/extentW,h/extentH)
  const gx=W/2+pad,gy=H/2+pad
  for(const s of layers){
    const ratio=scale/H
    s.x=w/2+s.x*scale-ratio*(s.a*gx+s.c*gy)
    s.y=h/2+s.y*scale-ratio*(s.b*gx+s.d*gy)
    s.a*=ratio;s.b*=ratio;s.c*=ratio;s.d*=ratio
    s.ink*=H
  }
  return layers
}
export function paint(ctx,art,options={}){
  const {x=0,y=0,width=ctx.canvas.width,height=ctx.canvas.height}=options
  const layers=plan(art,width,height,options)
  const entry=layers.map(s=>art.paths[s.slot])
  if(!entry.every(p=>p instanceof Path2D))throw new TypeError('Call plate() before painting')
  ctx.save()
  try{
    ctx.translate(x,y)
    ctx.lineJoin='round'
    for(const s of layers){
      ctx.save()
      try{
        ctx.transform(s.a,s.b,s.c,s.d,s.x,s.y)
        const path=art.paths[s.slot]
        if(s.fill){ctx.fillStyle=s.fill;ctx.fill(path,'evenodd')}
        ctx.strokeStyle=s.stroke
        ctx.lineWidth=s.ink
        ctx.stroke(path)
      }finally{ctx.restore()}
    }
  }finally{ctx.restore()}
}

export function printSVG(set,options={}){
  const {width=1600,height=800}=options
  const layers=plan(set,width,height,options)
  let defs='',uses=''
  const used=new Set()
  for(const s of layers){
    if(!used.has(s.slot)){
      const d=set.paths[s.slot]
      if(typeof d!=='string'||/[^MZ0-9. ]/.test(d))throw new Error('Expected exported outlines')
      defs+='<path id="c'+s.slot+'" d="'+d+'"/>'
      used.add(s.slot)
    }
    const transform=[s.a,s.b,s.c,s.d,s.x,s.y].map(v=>+v.toFixed(7)).join(' ')
    uses+='<use href="#c'+s.slot+'" transform="matrix('+transform+')" fill="'+(s.fill??'none')+'" stroke="'+s.stroke+'" stroke-width="'+s.ink.toFixed(5)+'"/>'
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'" fill-rule="evenodd" stroke-linejoin="round"><defs>'+defs+'</defs>'+uses+'</svg>'
}
