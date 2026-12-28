export const meta={
  id:'orchard-current',title:'Orchard current',kind:'component',ratio:1.68,
  tags:['fruit','cutouts','collision','wordmark'],
  use:'Clear floating fruit from a juice label. The slices turn and knock into their neighbours as the current shifts.',
  interaction:'Sweep a path through the fruit. Tap or press Space to reverse the current. Arrows send a gust across the label.',
  defaults:{paper:'#edb9c9',ink:'#791324',accent:'#fff9d8',font:'Fraunces, Georgia, serif',text:'Succo',
    images:['@kitchen/2'],crop:[.441,.428,.304,.232],duration:3560}
}
export function mount(root,p,api){
  api.css(`
    .press,.press>*{position:absolute;inset:0;width:100%;height:100%;display:block}
    .press{touch-action:pan-y;cursor:grab;user-select:none;isolation:isolate}
    .press:focus-visible{outline-offset:-5px}.press:active{cursor:grabbing}.press>*{pointer-events:none}
    .fruit{transform-origin:0 0}
    .press text{font:800 278px var(--font);letter-spacing:-.08em;fill:var(--ink)}
    .press .relief{fill:var(--accent)}
    @container(max-aspect-ratio:1/1){.press svg{top:12%;height:76%}}
  `)
  const press=api.el('div',{class:'press',role:'group',tabindex:0,'aria-label':p.text+'. '+meta.interaction},root)
  const mark=api.svg('svg',{viewBox:'0 0 1000 550',preserveAspectRatio:'none','aria-hidden':true},press)
  for(const [x,y,cls] of [[152,362,'relief'],[148,354,'name']]){
    api.svg('text',{x,y,class:cls,textLength:695,lengthAdjust:'spacingAndGlyphs',transform:'rotate(-9 500 275)'},mark,p.text)
  }
  const canvas=api.el('canvas',{class:'fruit'},press)
  const c=canvas.getContext('2d')
  const im=api.el('img',{alt:''})
  const wheel=api.el('canvas'),g=wheel.getContext('2d')
  wheel.width=wheel.height=654
  const {min,max,sin,cos,hypot,PI}=Math
  const seats=[
    [.006,.625,.234,.92],[.049,.238,.171,.35],[.208,.006,.219,-.9],
    [.438,.035,.159,1.3],[.64,-.086,.199,-.7],[.858,-.073,.143,.65],
    [.995,.231,.218,1.6],[.98,.67,.155,-.34],[.825,.934,.266,-1.2],
    [.571,1.02,.18,.3],[.358,1.065,.194,2.4],[.107,1.02,.211,-2.1]
  ]
  let W=1,H=1,span=1,current=0,fruit=[],down=null,last=null,stop=null
  function cut(){
    if(!im.naturalWidth)return
    const [x,y,rx,ry]=p.crop
    g.clearRect(0,0,654,654)
    g.save()
    g.translate(327,327)
    const edge=new Path2D()
    for(let i=0;i<180;i++){
      const a=i/90*PI,r=304+1.6*sin(a*12)+1.4*cos(a*7)
      edge.lineTo(cos(a)*r,sin(a)*r)
    }
    edge.closePath();g.clip(edge)
    g.drawImage(im,(x-rx)*im.naturalWidth,(y-ry)*im.naturalHeight,rx*2*im.naturalWidth,ry*2*im.naturalHeight,-308,-308,616,616)
    g.lineWidth=7;g.strokeStyle=p.accent;g.stroke(edge)
    g.restore()
    draw()
  }
  function draw(){
    c.clearRect(0,0,W,H)
    for(const a of fruit){
      c.save()
      c.translate(a.x,a.y);c.rotate(a.angle)
      const r=a.r*1.07
      c.shadowColor='#69082259';c.shadowBlur=a.r*.12;c.shadowOffsetX=a.r*.043;c.shadowOffsetY=a.r*.064
      c.drawImage(wheel,-r,-r,r*2,r*2)
      c.restore()
    }
  }
  function berth(i,s){
    const t=(i+12+s)%12,l=Math.floor(t),u=t-l
    const a=seats[l],b=seats[(l+1)%12]
    return {x:(a[0]+u*(b[0]-a[0]))*W,y:(a[1]+u*(b[1]-a[1]))*H,
      r:seats[i][2]*span,angle:seats[i][3]+s*.78,vx:0,vy:0,spin:0}
  }
  function pause(){stop?.();stop=null}
  function wake(){
    if(stop||api.reduced)return
    let time=0
    stop=api.frame((_,ms)=>{
      const dt=min(2.4,ms/16.667)
      time+=ms
      let speed=0
      for(let i=0;i<fruit.length;i++){
        const a=fruit[i],b=berth(i,current)
        a.vx=(a.vx+(b.x-a.x)*.009*dt)*.89**dt
        a.vy=(a.vy+(b.y-a.y)*.009*dt)*.89**dt
        a.spin*=.94**dt
        a.angle+=a.spin*dt
        a.x+=a.vx*dt;a.y+=a.vy*dt
        speed+=hypot(a.vx,a.vy)+absSpin(a)
        for(let j=0;j<i;j++){
          const other=fruit[j],dx=a.x-other.x,dy=a.y-other.y,len=max(1,hypot(dx,dy))
          const push=(a.r+other.r)*.938-len
          if(push<=0)continue
          const force=push*.35/len
          const bx=dx*force,by=dy*force
          a.x+=bx;a.y+=by;other.x-=bx;other.y-=by
          const rel=((a.vx-other.vx)*dx+(a.vy-other.vy)*dy)/len
          if(rel<0){
            a.vx-=rel*dx/len*.67;a.vy-=rel*dy/len*.67
            other.vx+=rel*dx/len*.67;other.vy+=rel*dy/len*.67
          }
        }
      }
      draw()
      if(time>2700||speed<span*.0011)pause()
    })
  }
  const absSpin=a=>Math.abs(a.spin*a.r)
  function push(x,y,dx,dy){
    api.stop()
    for(const a of fruit){
      const vx=a.x-x,vy=a.y-y,len=max(1,hypot(vx,vy))
      const weight=max(0,1-len/(a.r+span*.252))**2
      const impulse=weight*span*.073
      a.vx+=vx/len*impulse+dx*.13*weight
      a.vy+=vy/len*impulse+dy*.13*weight
      a.spin+=weight*((dx*vy-dy*vx)/len/span*.68+.042)
      const damp=min(1,span*.067/max(1,hypot(a.vx,a.vy)))
      a.vx*=damp;a.vy*=damp
    }
    if(api.reduced){
      for(const a of fruit){a.x+=a.vx*3;a.y+=a.vy*3;a.vx=a.vy=0}
      draw()
    }else wake()
  }
  function swirl(){
    pause()
    const from=fruit,to=current<1?2:0
    const original=current
    api.tween(1150,t=>{
      const u=t*t*(3-2*t)
      current=original+(to-original)*u
      fruit=from.map((a,i)=>{
        const b=berth(i,current),d=berth(i,original)
        b.x+=(a.x-d.x)*(1-u)
        b.y+=(a.y-d.y)*(1-u)
        b.angle=a.angle+(to-original)*u*1.12
        return b
      })
      draw()
    })
  }
  function point(e){
    const b=press.getBoundingClientRect()
    return [(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]
  }
  api.on(press,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    last=down=point(e);press.setPointerCapture(e.pointerId)
  })
  api.on(press,'pointermove',e=>{
    if(!e.isPrimary||(!down&&e.pointerType!=='mouse'))return
    const [x,y]=point(e)
    if(last)push(x,y,x-last[0],y-last[1])
    last=[x,y]
  })
  api.on(press,'pointerup',e=>{
    if(!down||!e.isPrimary)return
    const [x,y]=point(e)
    if(hypot(x-down[0],y-down[1])<10)swirl()
    down=null
  })
  api.on(press,'pointerleave',()=>last=null)
  api.on(press,'pointercancel',()=>down=null)
  api.on(press,'keydown',e=>{
    const d={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]
    if(d)push(W*(.5+.405*d[0]),H*(.5+.405*d[1]),-d[0]*span,-d[1]*span)
    else if(e.key===' '||e.key==='Enter')swirl()
    else return
    e.preventDefault()
  })
  api.on(im,'load',cut)
  im.src=p.images[0]
  api.resize((w,h)=>{
    pause()
    const k=min(2,1680/max(w,h,1))
    W=canvas.width=max(1,Math.round(w*k));H=canvas.height=max(1,Math.round(h*k))
    span=min(W*.715,H);fruit=seats.map((_,i)=>berth(i,current))
    draw()
  })
  function seek(t){
    pause()
    current=2*t*t*(3-2*t)
    const x=(t*1.39-.2)*W,y=(.55-.39*sin(t*PI*2))*H
    fruit=seats.map((_,i)=>{
      const a=berth(i,current),dx=a.x-x,dy=a.y-y,len=max(hypot(dx,dy),1)
      const force=max(0,span*.6-len)*.56*sin(PI*t)
      a.x+=force*dx/len;a.y+=force*dy/len;a.angle+=force/span*4
      return a
    })
    draw()
  }
  return {seek,play:()=>api.tween(p.duration,seek),destroy:pause}
}
