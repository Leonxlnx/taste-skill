export const meta={
  id:'oblique-ratio',title:'Oblique ratio',kind:'text',
  tags:['slash','reciprocal','drag','contrast'],
  use:'Balance two opposing words across a slash that changes both the widths and the lean of the type.',
  interaction:'Drag the division left or right, or use the arrow keys. Tap or press Enter to rock the balance.',
  ratio:2.08,defaults:{text:'MORE / LESS',paper:'#f4f3df',ink:'#112526',accent:'#fa4557',font:'Barlow Condensed, Impact, sans-serif',duration:3050}
}

export function mount(root,p,api){
  const copy=String(p.text??'').trim()||meta.defaults.text
  let left,right
  const mark=copy.search(/[\/／]/u)
  if(mark>0&&mark<copy.length-1){
    left=copy.slice(0,mark).trim();right=copy.slice(mark+1).trim()
  }else if(/\s/u.test(copy)){
    const parts=copy.split(/\s+/u),half=Math.ceil(parts.length/2)
    left=parts.slice(0,half).join(' ');right=parts.slice(half).join(' ')
  }else{
    const chars=Intl.Segmenter?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(copy),s=>s.segment):Array.from(copy)
    const cut=Math.ceil(chars.length/2)
    left=chars.slice(0,cut).join('');right=chars.slice(cut).join('')||left
  }
  api.css('button,canvas{display:block;width:100%;height:100%}button{border:0;background:none;cursor:ew-resize;padding:0;touch-action:pan-y}button:focus-visible{outline:3px solid var(--accent);outline-offset:-6px}')
  const button=api.el('button',{type:'button','aria-label':copy+' — adjust division','aria-keyshortcuts':'ArrowLeft ArrowRight'},root)
  const sheet=api.el('canvas',{'aria-hidden':'true'},button),g=sheet.getContext('2d')
  const face='900 260px '+p.font
  let w=0,h=0,proportion=.634,lean=.201,stats,grab=null,dragged=false
  function measure(){
    if(api.signal.aborted)return
    g.font=face
    stats=[left,right].map(str=>{
      const m=g.measureText(str)
      return {str,w:Math.max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight),h:Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent),x:m.actualBoundingBoxLeft,y:m.actualBoundingBoxAscent}
    })
    draw()
  }
  function draw(){
    if(!w||!h||!stats)return
    const cap=Math.min(h*.618,w*.61,w*.74*stats.reduce((v,r)=>v+r.h/r.w,0))
    const slash=Math.min(w*.057,cap*.145),margin=Math.min(.042*w,cap*.19)
    const gap=Math.min(cap*.087,w*.027)
    const usable=w-2*margin-2*gap-slash-cap*Math.abs(lean)
    const x=margin+cap*Math.abs(lean)/2,divide=x+usable*proportion+gap+slash/2
    g.fillStyle=p.paper;g.fillRect(0,0,w,h)
    // Set both lines in the coordinate system of the oblique. Side bearings stay parallel.
    g.save();g.transform(1,0,-lean,1,0,h/2)
    g.fillStyle=p.ink;g.fillRect(divide,-h,w+h,2*h)
    g.fillStyle=p.accent;g.fillRect(divide-slash/2,-h,slash,2*h)
    stats.forEach((s,i)=>{
      const span=usable*(i?1-proportion:proportion)
      g.save();g.translate(i?divide+slash/2+gap:x,-cap/2);g.scale(span/s.w,cap/s.h)
      g.font=face;g.fillStyle=i?p.paper:p.ink;g.fillText(s.str,s.x,s.y);g.restore()
    })
    g.restore()
  }
  function seek(t){
    const phi=2*Math.PI*t
    proportion=.5+.225*Math.cos(phi+.933)
    lean=.201+.173*Math.sin(phi)
    draw()
  }
  function play(){api.tween(p.duration,seek)}
  function set(value){
    api.stop();proportion=Math.max(.225,Math.min(.775,value))
    lean=.11+.195*(1-Math.abs(2*proportion-1));draw()
  }
  api.on(button,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    dragged=false;api.stop()
    grab={id:e.pointerId,x:e.clientX,ratio:proportion,w:Math.max(1,button.getBoundingClientRect().width)}
    button.setPointerCapture(e.pointerId)
  })
  api.on(button,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    const dx=e.clientX-grab.x
    if(Math.abs(dx)>3)dragged=true
    if(dragged)set(grab.ratio+dx/(grab.w*.75))
  })
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(button,name,()=>{grab=null})
  api.on(button,'click',e=>{if(!dragged||!e.detail)play();dragged=false})
  api.on(button,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
    e.preventDefault();set(e.key==='Home'?.225:e.key==='End'?.775:proportion+(e.key==='ArrowRight'?.05:-.05))
  })
  measure()
  api.resize((a,b)=>{
    const d=Math.min(2,2400/Math.max(1,a,b))
    w=sheet.width=Math.round(a*d);h=sheet.height=Math.round(b*d);draw()
  })
  root.ownerDocument.fonts?.load(face,copy).then(measure,()=>{})
  return {seek,play}
}
