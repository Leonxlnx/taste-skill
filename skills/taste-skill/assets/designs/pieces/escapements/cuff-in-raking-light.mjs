export const meta={
  id:'cuff-in-raking-light',title:'Cuff in raking light',kind:'component',ratio:1.32,
  tags:['jewelry','metal finishes','lighting','cuff'],
  use:'Compare the satin brushing, mirror-polished rim and narrow inlaid seam of an open cuff as the studio light moves.',
  interaction:'Move horizontally to sweep the light. Move vertically to widen the reflection. The arrow keys adjust both properties.',
  defaults:{paper:'#203997',ink:'#080f28',accent:'#e5b870',duration:3700}
}

export function mount(root,p,api){
  api.css('canvas{display:block;width:100%;height:100%;cursor:crosshair;touch-action:pan-y}canvas:focus-visible{outline:2px solid #fff;outline-offset:-4px}')
  const view=api.el('canvas',{role:'slider','aria-label':'Position of the reflected light','aria-valuemin':0,'aria-valuemax':100,tabindex:0},root)
  const c=view.getContext('2d')
  const {cos,sin,PI}=Math,T=2*PI
  const incline=.594,rise=Math.sqrt(1-incline*incline)
  const a=1.936,b=.53
  let W,H,k,light=.43,soft=.51,drag
  const clamp=x=>Math.min(1,Math.max(0,x))
  const steel=['#090e14','#353941','#a4a8ae','#f3f5ef','#181e25','#74767b','#ebeff3','#383e47','#121418']
  const gold=['#271606','#a5672d','#ffe5a0',p.accent,'#965424','#fce292','#fff9d8','#9e5e22','#55300d']
  function gradient(g,arr){arr.forEach((v,i)=>g.addColorStop(i/(arr.length-1),v));return g}
  const diag=(x,y,X,Y,pal)=>gradient(c.createLinearGradient(x,y,X,Y),pal)
  const pt=(t,r,z)=>[cos(t)*r,sin(t)*r*incline-z*rise]
  function arc(path,start,end,r,z,reverse=false){
    path.ellipse(0,-z*rise,r,r*incline,0,start,end,reverse)
  }
  function wall(start,end,r,h,l){
    const path=new Path2D()
    arc(path,start,end,r,h);arc(path,end,start,r,l,true);path.closePath()
    return path
  }
  function lip(start,end,r,q,z,Z,paint){
    const path=new Path2D()
    arc(path,start,end,r,z);arc(path,end,start,q,Z,true);path.closePath()
    c.fillStyle=paint;c.fill(path)
  }
  function stripe(start,end,r,z,width,stroke){
    const path=new Path2D()
    arc(path,start,end,r,z)
    c.strokeStyle=stroke;c.lineWidth=width;c.stroke(path)
  }
  // Evaluate the strip-light reflection in angular space. The polished
  // facets preserve the sharp flags. The satin cylinder broadens them.
  function metal(r,back,matte){
    const paint=c.createLinearGradient(-r,0,r,0)
    const s=(.06+soft*.17)*(matte?1.67:.8)
    const sweep=-.99+light*1.98
    for(let i=0;i<=104;i++){
      const n=i/52-1
      const reflection=(back?-1:1)*Math.asin(n)*1.48-sweep
      const lamp=(at,width)=>Math.exp(-((reflection-at)**2)/(width*width))
      let value=(matte?103:60)+147*lamp(-.68,s*1.7)+112*lamp(.4,s)-68*lamp(.91,s)+107*lamp(1.54,s*.6)-55*lamp(-1.45,.32)
      if(!matte)value+=155*lamp(-.03,s*.37)+72*lamp(.68,.07)-53*lamp(-.34,.1)
      if(back)value*=.77
      value=Math.max(9,Math.min(246,value))
      const q=back?16:9
      paint.addColorStop(i/104,'rgb('+Math.round(value*.97)+' '+Math.round(value+1)+' '+Math.round(value+q)+')')
    }
    return paint
  }
  function cut(t,dir){
    const path=new Path2D()
    const vertices=[[184,-76],[189,-80],[215,-80],[221,-74],[221,74],[215,80],[189,80],[184,75]]
    vertices.forEach(([r,z],i)=>{if(!i)path.moveTo(...pt(t,r,z));else path.lineTo(...pt(t,r,z))})
    path.closePath()
    const [x,y]=pt(t,185,80),[X,Y]=pt(t,218,-80)
    c.fillStyle=diag(x-18,y+28,X-15,Y,dir>0?['#595f68','#ebf0ec','#909398','#464953','#a1b0c1']:['#252933','#d0dbe2','#6f7276','#373c49'])
    c.fill(path);c.lineWidth=.85;c.strokeStyle='#142037';c.stroke(path)
    c.save();c.clip(path)
    for(let i=1;i<110;i++){
      const h=80-i*1.5
      c.beginPath();c.moveTo(...pt(t,180,h));c.lineTo(...pt(t,224,h))
      c.strokeStyle=i%2?'#ffffff26':'#121b2c33';c.lineWidth=.5;c.stroke()
    }
    const goldEdge=diag(x,y,X,Y,gold)
    for(const z of [65,-65]){
      c.beginPath();c.moveTo(...pt(t,183,z));c.lineTo(...pt(t,222,z))
      c.strokeStyle=goldEdge;c.lineWidth=4;c.stroke()
    }
    c.restore()
  }
  function front(start,end){
    const polished=metal(221,false,false),brushed=metal(221,false,true)
    const fill=wall(start,end,221,75,-75)
    c.fillStyle=brushed;c.fill(fill)
    c.save();c.clip(fill)
    const grad=diag(-210,50,-148,214,['#cddcfc52','#ffffff04','#12203954'])
    c.fillStyle=grad;c.fill(fill)
    for(let n=0;n<200;n++){
      const h=n*.61-61
      stripe(start,end,221,h,.46,n%3?'#fbfeff26':'#050b194a')
    }
    for(const sign of [-1,1]){
      const z=sign*65
      c.fillStyle=polished;c.fill(wall(start,end,221,z+10,z-10))
      stripe(start,end,221,z-sign*2,5,'#191a1c')
      stripe(start,end,221,z-sign*2,3.8,diag(-220,0,220,10,gold))
      stripe(start,end,221,z-sign*6,.9,'#f1ffffc9')
      stripe(start,end,221,z+sign*7,1,'#14192191')
    }
    c.restore()
    lip(start,end,221,215,-74,-80,polished)
    stripe(start,end,215,-80,1.3,'#0e111e')
    stripe(start,end,221,-74,1.15,'#f4fcff')
  }
  function draw(l,s){
    light=clamp(l);soft=clamp(s)
    view.setAttribute('aria-valuenow',Math.round(light*100))
    if(!W)return
    c.setTransform(k,0,0,k,view.width/2,view.height*.49)
    c.fillStyle=p.paper;c.fillRect(-W,-H,2*W,2*H)
    c.fillStyle=diag(-W/2,-H*.42,W/2,H*.5,['#ffffff1d','#ffffff00','#0809165c']);c.fillRect(-W,-H,2*W,2*H)
    c.rotate(-.43)
    c.save();c.translate(16,23)
    for(const [w,opacity] of [[100,.07],[71,.11],[46,.21],[30,.45]]){
      c.globalAlpha=opacity;stripe(a,T+b,203,-80,w,p.ink)
    }
    c.restore()
    const hard=metal(221,false,false)
    const top=gradient(c.createConicGradient(-.64+.65*light,0,-80*rise),[...steel,...steel,steel[0]])
    const inside=wall(PI,T,184,76,-76)
    c.fillStyle=metal(184,true,false);c.fill(inside)
    c.save();c.clip(inside)
    const shade=diag(0,-171,20,20,['#050b175e','#e7f2ff0f','#181d3180'])
    c.fillStyle=shade;c.fill(inside)
    for(const z of [-65,65]){
      stripe(PI,T,184,z,5,'#261e19');stripe(PI,T,184,z,3.5,diag(-180,0,180,4,gold))
    }
    for(let n=0;n<2;n++)stripe(PI,T,184,-74+n*2,1.5,n?'#1824395a':'#d5e0e69e')
    c.restore()
    stripe(PI,T,184,-76,1.4,'#0a1427')
    // Exposed end caps meet the rear wall, then the front cheeks and rim.
    cut(a,-1);cut(b,1)
    front(a,PI);front(0,b)
    lip(a,T+b,221,215,74,80,hard)
    lip(a,T+b,215,189,80,80,top)
    lip(a,T+b,189,184,80,75,metal(184,true,false))
    stripe(a,T+b,215,80,1.4,'#e8f1f7')
    stripe(a,T+b,189,80,.95,'#fcffff')
    stripe(a,T+b,203,80,1.7,'#121820cd')
    stripe(a,T+b,201,80,1,'#f7faffb8')
  }
  api.resize((w,h)=>{
    if(!w||!h)return
    const d=Math.min(2,1440/Math.max(w,h))
    view.width=Math.round(w*d);view.height=Math.round(h*d)
    k=Math.min(view.width/568,view.height/491)
    W=view.width/k;H=view.height/k;draw(light,soft)
  })
  function relight(e){
    const b=view.getBoundingClientRect()
    api.stop();draw((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height)
  }
  api.on(view,'pointerdown',e=>{
    if(e.button)return
    view.setPointerCapture(e.pointerId);drag=e.pointerId;relight(e)
  })
  api.on(view,'pointermove',e=>{if(e.pointerId===drag||e.pointerType==='mouse')relight(e)})
  api.on(view,'lostpointercapture',()=>{drag=null})
  api.on(view,'keydown',e=>{
    const d={ArrowLeft:[-.05,0],ArrowRight:[.05,0],ArrowUp:[0,-.07],ArrowDown:[0,.07]}[e.key]
    if(d){e.preventDefault();api.stop();draw(light+d[0],soft+d[1])}
  })
  function seek(t){draw(.5-.42*cos(PI*t*t*(3-2*t)),.44+.25*sin(2*PI*t))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
