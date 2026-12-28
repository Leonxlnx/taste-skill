export const meta={
  id:'glacier-bearing',title:'Glacier bearing',kind:'component',ratio:1.55,
  tags:['alpine','protractor','magnification'],
  use:'Read the steepness of a ridge against a pivoting protractor with a magnifying centre.',
  interaction:'Drag the lens or move it with the arrow keys. Drag along the arc or press the bracket keys to turn the base. Tap or press Enter to inspect another slope.',
  defaults:{paper:'#f4f3e7',ink:'#142e36',accent:'#fa492e',font:'IBM Plex Mono, monospace',
    images:['@alpine/2','@alpine/8','@alpine/5'],zoom:2.55,duration:3770}
}
export function mount(root,p,api){
  api.css(`
    .ridge,.ridge img,.ridge canvas{display:block;position:absolute;inset:0;width:100%;height:100%}
    .ridge{overflow:hidden;touch-action:pan-y;cursor:move;user-select:none;background:var(--ink)}
    .ridge:focus-visible{outline-offset:-5px;outline-color:var(--accent)}
    .ridge img{pointer-events:none;object-fit:cover;filter:grayscale(1) contrast(.9)}
    .ridge canvas{pointer-events:none}
  `)
  const ridge=api.el('div',{class:'ridge',tabindex:0,role:'group','aria-label':meta.interaction},root)
  const scenes=p.images.map((src,i)=>{
    const im=api.el('img',{src,alt:'',draggable:false},ridge)
    api.on(im,'load',()=>render())
    im.style.opacity=i===0?1:0
    return im
  })
  const plate=api.el('canvas',{},ridge),c=plate.getContext('2d')
  const {min,max,sin,cos,PI,atan2,hypot}=Math
  const clamp=(v,l,h)=>max(l,min(v,h))
  let W=1,H=1,R=1,index=0,bearing=-.128,x=.515,y=.61,drag=null
  function line(a,b,u,v,t,col){
    c.strokeStyle=col;c.lineWidth=t;c.beginPath();c.moveTo(a,b);c.lineTo(u,v);c.stroke()
  }
  function ring(radius,width,color,begin=PI,end=2*PI){
    c.beginPath();c.arc(0,0,radius,begin,end)
    c.lineWidth=width;c.strokeStyle=color;c.stroke()
  }
  function glass(mag){
    const im=scenes[index]
    if(!im?.naturalWidth)return
    c.save()
    c.rotate(-bearing)
    const s=max(W/im.naturalWidth,H/im.naturalHeight)*mag/R
    const a=im.naturalWidth*s,b=im.naturalHeight*s
    c.drawImage(im,(.5-x)*W/R*mag-a/2,(.5-y)*H/R*mag-b/2,a,b)
    c.restore()
  }
  function render(){
    c.clearRect(0,0,W,H)
    c.save()
    c.translate(x*W,y*H)
    c.rotate(bearing)
    c.scale(R,R)
    const rule=new Path2D()
    rule.moveTo(-1,0);rule.arc(0,0,1,PI,PI*2)
    rule.lineTo(1,.244);rule.arcTo(1,.26,.981,.26,.016)
    rule.lineTo(-.981,.26);rule.arcTo(-1,.26,-1,.244,.016);rule.closePath()
    c.shadowColor='#080c11a3';c.shadowBlur=.036*R;c.shadowOffsetX=R*.021;c.shadowOffsetY=R*.041
    c.fillStyle=p.ink;c.fill(rule)
    c.shadowColor='transparent'
    c.save();c.clip(rule)
    c.fillStyle=p.paper;c.fillRect(-1,-1,2,1.3)
    glass(1.055)
    c.globalAlpha=.72;c.fillStyle=p.paper;c.fillRect(-1,-1,2,1.3);c.globalAlpha=1
    c.save()
    c.beginPath();c.arc(0,0,.775,PI,2*PI);c.lineTo(.775,.103)
    c.lineTo(-.775,.103);c.closePath();c.clip()
    glass(clamp(Number(p.zoom)||2.55,1.1,5))
    const sheen=c.createLinearGradient(-1,-.8,1,.2)
    ;[[0,'#e9ffff40'],[.21,'#ffffff0d'],[.42,'#fff0'],[.73,'#0000'],[.85,'#d7e8e933'],[1,'#0001']].forEach(([k,col])=>sheen.addColorStop(k,col))
    c.fillStyle=sheen;c.fillRect(-1,-1,2,1.4);c.restore()
    ring(.78,.005,'#fff9');ring(.775,.005,'#06182363')
    ring(.986,.003,p.ink)
    c.font='600 .047px '+p.font
    c.textAlign='center';c.textBaseline='middle'
    for(let i=0;i<=180;i++){
      const a=i/180*PI
      const len=i%10===0?.092:i%5===0?.067:.034
      const col=i===90?p.accent:p.ink
      c.save();c.rotate(a)
      line(-.982,0,-.982+len,0,i%5===0?.0048:.0028,col)
      if(i%10===0&&i!==0&&i!==180){
        c.translate(-.84,0);c.rotate(-PI/2);c.fillStyle=col
        c.fillText(String(i),0,0)
      }
      c.restore()
    }
    line(-1,.11,1,.11,.004,p.ink)
    line(-1,.244,1,.244,.003,p.ink)
    for(let i=-75;i<=75;i++){
      const u=i*.013
      const len=i%10===0?.082:i%5===0?.061:.034
      line(u,.244,u,.244-len,i%5===0?.0045:.0026,p.ink)
    }
    line(-1,0,1,0,.004,p.accent)
    line(0,-.984,0,.101,.004,p.accent)
    ring(.053,.009,p.accent,0,PI*2)
    ring(.04,.003,p.paper,0,PI*2)
    c.lineWidth=.016;c.strokeStyle='#ffffffa1';c.stroke(rule)
    c.restore()
    c.lineWidth=.0036;c.strokeStyle='#0009';c.stroke(rule)
    c.restore()
  }
  function point(e){
    const b=ridge.getBoundingClientRect()
    return [(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]
  }
  function move(a,b){x=clamp(a,.086,.914);y=clamp(b,.17,.89);render()}
  function next(){
    scenes[index].style.opacity=0
    index=(index+1)%scenes.length
    scenes[index].style.opacity=1
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    render()
  }
  api.on(ridge,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    const [u,v]=point(e),dx=(u-x)*W,dy=(v-y)*H
    const distance=hypot(dx,dy)/R
    drag={u,v,x,y,angle:atan2(dy,dx),initial:bearing,turn:distance>.69&&distance<1.09,far:distance>=1.09}
    ridge.setPointerCapture(e.pointerId)
  })
  api.on(ridge,'pointermove',e=>{
    if(!e.isPrimary||(!drag&&e.pointerType!=='mouse'))return
    const [u,v]=point(e)
    if(!drag){
      const r=hypot((u-x)*W,(v-y)*H)/R
      ridge.style.cursor=r>.69&&r<1.09?'grab':'move'
      return
    }
    api.stop()
    if(drag.turn){
      bearing=drag.initial+atan2((v-y)*H,(u-x)*W)-drag.angle
      render()
    }else if(!drag.far)move(drag.x+u-drag.u,drag.y+v-drag.v)
    else move(u,v)
  })
  api.on(ridge,'pointerup',e=>{
    if(!drag||!e.isPrimary)return
    const [u,v]=point(e)
    if(hypot((u-drag.u)*W,(v-drag.v)*H)<10)next()
    drag=null
  })
  api.on(ridge,'pointercancel',()=>drag=null)
  api.on(ridge,'keydown',e=>{
    const d={ArrowLeft:[-.032,0],ArrowRight:[.032,0],ArrowUp:[0,-.035],ArrowDown:[0,.035]}[e.key]
    api.stop()
    if(d)move(x+d[0],y+d[1])
    else if(e.key==='['||e.key===']'){bearing+=e.key==='['?-.055:.055;render()}
    else if(e.key==='Enter'||e.key===' ')next()
    else return
    e.preventDefault()
  })
  api.resize((w,h)=>{
    const k=min(2,1890/max(w,h,1))
    W=plate.width=max(1,Math.round(w*k));H=plate.height=max(1,Math.round(h*k))
    R=min(H*.484,W*.434);render()
  })
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)render()})
  function seek(t){
    const u=t*t*(3-2*t)
    bearing=-.128+.36*sin(PI*u*2.35)
    move(.515-.183*sin(PI*u*2.32),.61-.114*sin(PI*u*1.3))
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
