export const meta={
  id:'palmette-lock',title:'Palmette lock',kind:'component',ratio:1.88,
  tags:['jewelry','emerald','clasp','art deco'],
  use:'See how the two safety wings clear a concealed tongue before the emerald box clasp separates.',
  interaction:'Pull the two sides apart or press Enter to unlatch. Arrow keys move the mechanism in either direction.',
  defaults:{paper:'#250e20',ink:'#080d19',accent:'#038468',duration:3150}
}

export function mount(root,p,api){
  api.css('canvas{display:block;width:100%;height:100%;cursor:ew-resize;touch-action:pan-y}canvas:focus-visible{outline:2px solid #fff;outline-offset:-5px}')
  const v=api.el('canvas',{role:'slider','aria-label':'Open or fasten clasp','aria-valuemin':0,'aria-valuemax':100,tabindex:0},root)
  const c=v.getContext('2d')
  const gold=['#59310a','#f7c476','#fff2c2','#c59550','#7c450a','#ffdf9b','#a17031','#fff6c1','#ae6e25']
  const stone=['#001511','#029d80','#04563f',p.accent,'#09291b','#18a38a','#013322']
  const {sin,cos,PI}=Math,clamp=x=>Math.min(1,Math.max(0,x)),ease=t=>clamp(t)**2*(3-2*clamp(t))
  let t=0,k,W,H,drag
  function grad(x,y,u,v,palette=gold){
    const g=c.createLinearGradient(x,y,u,v)
    palette.forEach((s,i)=>g.addColorStop(i/(palette.length-1),s));return g
  }
  function shape(pts,fill,line,width=1){
    const d=new Path2D()
    if(typeof pts==='string')d.addPath(new Path2D(pts))
    else{d.moveTo(...pts[0]);pts.slice(1).forEach(pt=>d.lineTo(...pt));d.closePath()}
    if(fill){c.fillStyle=fill;c.fill(d)}
    if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke(d)}
  }
  function disk(x,y,r,fill,line,width=1){
    c.beginPath();c.arc(x,y,r,0,PI*2)
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
  }
  function box(x,y,w,h,r,fill,line,width=1){
    c.beginPath();c.roundRect(x,y,w,h,r)
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
  }
  function cab(x,y,r){
    disk(x+1,y+1,r+1.6,p.ink)
    disk(x,y,r+1,grad(x-r,y-r,x+r,y+r))
    disk(x,y,r*.76,grad(x-r,y+r,x+r,y-r,['#82776b','#fafbef','#95a7bd','#fff9ec','#484339']))
    const n=8
    for(let i=0;i<n;i++){
      const a=i*PI*2/n,b=(i+1)*PI*2/n
      shape([[x+r*.75*cos(a),y+r*.75*sin(a)],[x+r*.75*cos(b),y+r*.75*sin(b)],[x,y]],['#ffffff','#88999e','#f5e5d7','#423c39','#f5fcff','#95a8af','#68675d','#e3e1d3'][i])
    }
    disk(x,y,r*.31,'#fbfff4')
  }
  function strand(start){
    for(let i=-1;i<=1;i++){
      const y=29*i
      for(let x=start;x<W+140;x+=34){
        const off=y+5*sin(x/71)
        box(x-8,off-11,39,23,11,'#1b080e',grad(x,off-12,x+16,off+11),4)
        box(x-8,off-10,39,21,10,null,'#fff2bc',.75)
        box(x+17,off-4,24,8,4,grad(x+17,off-5,x+41,off+4),'#402306')
      }
    }
    box(start-15,-46,25,94,5,grad(start-15,-5,start+11,-7),'#2d1907',2)
    for(let y=-35;y<=35;y+=14)cab(start-2,y,5.5)
  }
  function wing(step){
    const top=step*1.03,outer=step*.34
    c.save();c.translate(252,0);c.rotate(-outer*.14);c.translate(-252,0)
    const frame=grad(82,-125,240,133)
    shape('M41 -89L132 -132Q154 -141 164 -126L255 -39L255 39L164 126Q154 141 132 132L41 89Z',frame,'#321b09',3)
    shape('M49 -83L135 -123Q146 -128 155 -120L247 -34L247 34L155 120Q147 127 135 123L49 83Z',p.ink,'#fff0b3',1)
    for(let y=-1;y<=1;y+=2){
      c.save();c.scale(1,y)
      for(let n=0;n<6;n++){
        const a=n/6,b=(n+1)/6
        const base=(u)=>[56+14*u,77*(1-u)]
        const tip=(u)=>[144+96*u,118-88*u]
        const [x0,y0]=base(a),[x1,y1]=tip(a),[x2,y2]=tip(b),[x3,y3]=base(b)
        const enamel=n%3===0?grad(x0,y0,x2,y2,stone):n%3===1?grad(x1,y1,x3,y3,['#020714','#34465b','#060f20','#141726']):grad(x0,y0,x1,y1,['#baa485','#fbefd7','#fff8e4','#857452'])
        shape([[x0,y0],[x1,y1],[x2,y2],[x3,y3]],enamel,frame,3)
        shape([[x0+1,y0-2],[x1-1,y1-2],[x2-2,y2+1]],'#ffffff12')
      }
      for(let n=0;n<8;n++)cab(146+n*13.8,124-n*13.1,4.4)
      c.restore()
    }
    shape([[61,0],[214,-22],[243,0],[214,22]],grad(94,0,230,18,stone),frame,4)
    for(let n=0;n<9;n++)cab(107+n*14,0,3.8+n*.49)
    c.restore()
    // The pair of long safety leaves hinges first. Their tips uncover the box.
    for(const dir of [-1,1]){
      c.save();c.scale(1,dir);c.translate(147,123);c.rotate(-.08-top*.54)
      const bevel=grad(-140,-45,0,26)
      shape('M14 0Q10 19 -6 15L-142 4Q-155 2 -151 -8L-131 -43Q-126 -50 -116 -43L-7 -16Q12 -15 14 0Z',bevel,'#3a1c07',1.8)
      shape('M-12 0L-140 -4L-122 -35L-17 -10Z',p.ink,'#f3d996',1.25)
      for(let n=0;n<7;n++)cab(-26-16*n,-6-1.6*n,4.4+n*.66)
      disk(0,0,11,grad(-9,-7,11,7),'#3d1c06')
      disk(0,0,6,grad(-5,3,7,-4,stone))
      c.restore()
    }
  }
  function octagon(w,h,cut){
    return [[-w+cut,-h],[w-cut,-h],[w,-h+cut],[w,h-cut],[w-cut,h],[-w+cut,h],[-w,h-cut],[-w,-h+cut]]
  }
  function jewel(open){
    shape(octagon(72,105,22),grad(-75,-96,80,74),'#371e09',3)
    shape(octagon(65,98,19),p.ink,'#ffecb3',2)
    for(let a=-1;a<=1;a+=2){
      for(let i=-6;i<=6;i++)cab(a*58,i*11.4,4.3)
      for(let i=-3;i<=3;i++)cab(i*12,a*90,4.6)
    }
    const rings=[octagon(50,81,18),octagon(46,74,16),octagon(37,64,14),octagon(30,56,11)]
    for(let k=0;k<3;k++){
      const u=rings[k],w=rings[k+1]
      for(let j=0;j<8;j++){
        const n=(j+1)%8
        shape([u[j],u[n],w[n],w[j]],grad(...u[j],...w[n],[stone[(j*3+k)%7],stone[(j+k+4)%7],stone[(8-j+k)%7]]),'#ffffff26',.6)
        shape([u[j],w[j],w[n]],(j+k)%3?'#021a0c52':'#a0ffd748')
      }
    }
    shape(rings[3],grad(-32,-58,30,57,['#002a20','#004631',p.accent,'#003720','#047553']),'#a2ffe676',1)
    shape([[-29,-43],[-19,-56],[18,-56],[29,-44],[29,-29+open*12],[-29,-2+open*12]],'#e8fffe26')
    for(const d of [-1,1])for(const f of [-1,1]){
      c.save();c.translate(44*d,74*f);c.rotate(-d*f*.68);box(-5,-10,10,19,4,grad(-5,0,5,0),'#402709');c.restore()
    }
  }
  function render(u){
    t=clamp(u)
    v.setAttribute('aria-valuenow',Math.round(100*t))
    v.setAttribute('aria-valuetext',t<.02?'Fastened':t<.42?'Safety leaves turning':t<.81?'Releasing tongue':'Open')
    if(!W)return
    c.setTransform(k,0,0,k,v.width/2,v.height/2)
    c.fillStyle=p.paper;c.fillRect(-W,-H,2*W,2*H)
    c.fillStyle=grad(-W*.49,-H*.24,W*.53,H*.21,['#0005','#0000','#ffffff08','#0003','#fff0','#0006']);c.fillRect(-W,-H,2*W,2*H)
    c.rotate(-.105)
    const open=ease((t-.35)/.65),lift=ease(t/.45),gap=148*open
    const zoom=1-.106*lift
    c.scale(zoom,zoom)
    const drawSides=(shadow)=>{for(const dir of [-1,1]){
      c.save();c.scale(dir,1);c.translate(gap,0)
      if(shadow){c.save();c.translate(-6*dir,20);c.globalAlpha=.42
      shape([[0,-90],[146,-136],[244,-44],[W,-39],[W,46],[252,45],[142,134],[0,94]],'#080105');c.restore()
      }else{strand(263);wing(lift)}
      c.restore()
    }}
    drawSides(true)
    const drawBox=()=>{c.save();c.translate(gap,0)
    box(-86,-63,159,126,9,grad(-90,-58,66,79),'#260c06',2)
    box(-77,-51,127,102,5,p.ink,'#d7a452',2)
    c.restore()}
    c.save();c.translate(-gap,0)
    box(42,-38,130,76,10,grad(83,-38,91,38),'#392108',2)
    box(60,-26,100,52,7,p.ink,'#f2dfa0',1.2)
    shape('M45 -20L144 -20Q161 -15 147 -5L137 14L51 14Z',grad(95,-20,92,14),'#4d320f')
    for(let x=112;x<=134;x+=4)box(x,-13,1.5,20,0,'#52290790')
    c.restore();drawBox();drawSides()
    c.save();c.translate(-gap,0);jewel(open);c.restore()
  }
  api.resize((w,h)=>{
    if(!w||!h)return
    const d=Math.min(2,1550/Math.max(w,h))
    v.width=Math.round(w*d);v.height=Math.round(h*d)
    k=Math.min(v.width/795,v.height/442)
    W=v.width/k;H=v.height/k;render(t)
  })
  function go(value){
    const start=t
    api.tween(.66*p.duration,u=>render(start+(value-start)*ease(u)))
  }
  api.on(v,'pointerdown',e=>{
    if(e.button||drag)return
    api.stop();v.setPointerCapture(e.pointerId)
    const b=v.getBoundingClientRect()
    drag={id:e.pointerId,x:e.clientX,dir:e.clientX<b.left+b.width/2?-1:1,width:b.width,start:t,moved:false}
  })
  api.on(v,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const dx=e.clientX-drag.x
    if(Math.abs(dx)>3)drag.moved=true
    if(drag.moved)render(drag.start+drag.dir*dx/(.24*drag.width))
  })
  api.on(v,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    if(!drag.moved)go(t>.5?0:1)
    drag=null
  })
  api.on(v,'lostpointercapture',()=>{drag=null})
  api.on(v,'keydown',e=>{
    if([' ','Enter','Home','End'].includes(e.key)){e.preventDefault();go(e.key==='Home'?0:e.key==='End'?1:t>.5?0:1);return}
    const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[e.key]
    if(d){api.stop();e.preventDefault();render(t+d*.05)}
  })
  return {seek:render,play(){api.tween(p.duration,render)}}
}
