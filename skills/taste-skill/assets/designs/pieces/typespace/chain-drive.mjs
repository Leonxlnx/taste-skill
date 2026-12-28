export const meta={
  id:'chain-drive',title:'Chain drive',kind:'text',
  tags:['cycling','roller chain','kinetic outline','mechanism'],
  use:'Run riveted bicycle links around the outside and inside contours of a club name.',
  interaction:'Scrub sideways to pull the chain. Tap or use Enter to coast. The arrow keys move one link.',
  ratio:1.75,defaults:{text:'COG',paper:'#d2f05b',ink:'#152019',accent:'#fafaf0',font:'Archivo, Arial Black, sans-serif',duration:2670}
}

export function mount(root,p,api){
  const copy=String(p.text||'COG').trim()||'COG'
  api.css('button{display:block;width:100%;height:100%;background:transparent;padding:0;border:0;cursor:grab;outline-offset:-4px!important;touch-action:pan-y}button:active{cursor:grabbing}canvas{display:block;width:100%;height:100%}')
  const stage=api.el('button',{type:'button','aria-label':'Run the chain around '+copy},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},stage),g=canvas.getContext('2d')
  const mask=api.el('canvas'),m=mask.getContext('2d',{willReadFrequently:true})
  let w,h,s,gear=0,loops=[],offsetX,offsetY,travel=1,start,dragged=false
  // Follow the directed boundary between solid and empty pixels. A counter
  // has the opposite winding to its parent, so the two chains mesh naturally.
  function trace(alpha,cols,rows,step){
    const paths=[],edges=new Map()
    const add=(a,b)=>{if(!edges.has(a))edges.set(a,[]);edges.get(a).push(b)}
    const on=i=>alpha[i*4+3]>127
    for(let i=cols;i<cols*(rows-1);i++)if(on(i)){
      if(!on(i-cols))add(i,i+1)
      if(!on(i+1))add(i+1,i+cols+1)
      if(!on(i+cols))add(i+cols+1,i+cols)
      if(!on(i-1))add(i+cols,i)
    }
    while(edges.size){
      const first=edges.keys().next().value
      let i=first,pts=[]
      do{
        pts.push([i%cols,Math.floor(i/cols)])
        const next=edges.get(i)
        if(!next)break
        const key=i;i=next.pop()
        if(!next.length)edges.delete(key)
      }while(i!==first)
      if(pts.length<6)continue
      const n=pts.length
      for(let j=0;j<3;j++)pts=pts.map(([x,y],k)=>{
        const a=pts[(k-2+n)%n],b=pts[(k+2)%n]
        return [(a[0]+2*x+b[0])/4,(a[1]+2*y+b[1])/4]
      })
      const lengths=[0]
      let sum=0
      pts.push(pts[0])
      for(let k=1;k<=n;k++){
        sum+=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1])
        lengths.push(sum)
      }
      const links=Math.max(4,Math.round(sum/(2*step))*2)
      if(sum<step*1.65)continue
      // Oversample the arc once. Playback reads adjacent positions with
      // linear interpolation, avoiding contour searches on every frame.
      const rail=[],kmax=links*12
      let cursor=1
      for(let k=0;k<kmax;k++){
        const d=sum*k/kmax
        while(cursor<n&&lengths[cursor]<d)cursor++
        const t=(d-lengths[cursor-1])/Math.max(.0001,lengths[cursor]-lengths[cursor-1])
        const a=pts[cursor-1],b=pts[cursor]
        rail.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])
      }
      paths.push({rail,links,pitch:sum/links})
    }
    return paths
  }
  function prepare(W,H){
    w=W;h=H
    if(!w||!h)return
    const px=Math.min(2,1890/w,1240/h)
    canvas.width=Math.round(px*w);canvas.height=Math.round(px*h)
    g.scale(px,px)
    m.font='900 184px '+p.font
    const metrics=m.measureText(copy)
    const span=Math.max(1,metrics.actualBoundingBoxLeft+metrics.actualBoundingBoxRight),high=Math.max(1,metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent)
    const unit=Math.min(1,2100/span,173/high)
    const cols=mask.width=Math.ceil(span*unit)+8,rows=mask.height=Math.ceil(high*unit)+8
    m.font='900 184px '+p.font
    m.translate(4,4);m.scale(unit,unit);m.fillText(copy,metrics.actualBoundingBoxLeft,metrics.actualBoundingBoxAscent)
    s=Math.min(w*.826/Math.max(1,cols-8),h*.551/Math.max(1,rows-8))
    offsetX=w*.5-cols*s*.5;offsetY=h*.5-rows*s*.5
    travel=Math.max(3,high*unit*.096)
    loops=trace(m.getImageData(0,0,cols,rows).data,cols,rows,travel)
    rotate(gear)
  }
  function pin(x,y,r,color){
    g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
  }
  function plate(a,b,r,fill,edge){
    const x=b[0]-a[0],y=b[1]-a[1]
    const len=Math.max(.001,Math.hypot(x,y))
    g.save();g.transform(x/len,y/len,-y/len,x/len,a[0],a[1])
    g.beginPath()
    g.arc(0,0,r,Math.PI*.389,Math.PI*1.611)
    g.bezierCurveTo(.47*len,-r*.55,.53*len,-r*.55,len-r*.342,-r*.94)
    g.arc(len,0,r,Math.PI*1.39,Math.PI*2.61)
    g.bezierCurveTo(.53*len,r*.55,.47*len,r*.55,r*.342,r*.94)
    g.closePath()
    g.fillStyle=fill;g.fill()
    g.strokeStyle=edge;g.lineWidth=r*.16;g.stroke()
    g.restore()
  }
  function rotate(q){
    gear=q
    if(!w||!h)return
    g.clearRect(0,0,w,h)
    g.save();g.translate(offsetX,offsetY);g.scale(s,s)
    for(const {rail,links,pitch} of loops){
      const offset=((q*12)%rail.length+rail.length)%rail.length, move=Math.floor(offset), t=offset-move
      const points=[]
      for(let i=0;i<links;i++){
        const j=(12*i+move)%rail.length
        const a=rail[j],b=rail[(j+1)%rail.length]
        points.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])
      }
      const size=pitch*.392
      for(let i=1;i<links;i+=2)plate(points[i],points[(i+1)%links],size*.86,p.ink,p.ink)
      for(let i=0;i<links;i+=2)plate(points[i],points[i+1],size,i%14===0?p.accent:p.ink,p.ink)
      for(let i=0;i<links;i++){
        const [x,y]=points[i],light=i%14<2
        pin(x,y,size*.556,light?p.ink:p.accent)
        pin(x,y,size*.333,light?p.accent:p.ink)
        pin(x-size*.055,y-size*.107,size*.141,light?p.ink:p.paper)
      }
    }
    g.restore()
  }
  function seek(t){rotate(23*t*t*(3-2*t))}
  function play(){api.tween(p.duration,seek)}
  api.on(stage,'pointerdown',e=>{if(e.button)return;api.stop();start={at:e.clientX,gear};dragged=false;stage.setPointerCapture(e.pointerId)})
  api.on(stage,'pointermove',e=>{
    if(!start||!stage.hasPointerCapture(e.pointerId))return
    const delta=e.clientX-start.at
    if(Math.abs(delta)>3)dragged=true
    if(dragged)rotate(start.gear+delta/Math.max(1,travel*s))
  })
  api.on(stage,'lostpointercapture',()=>{start=null})
  api.on(stage,'click',e=>{
    if(e.detail&&dragged)return
    const from=gear
    api.tween(p.duration,t=>rotate(from+21*(1-(1-t)**3)))
  })
  api.on(stage,'keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){api.stop();e.preventDefault();rotate(gear+(e.key==='ArrowRight'?1:-1))}})
  api.resize(prepare)
  root.ownerDocument.fonts?.load('900 184px '+p.font,copy).then(()=>{if(!api.signal.aborted)prepare(w,h)}).catch(()=>{})
  return {seek,play}
}
