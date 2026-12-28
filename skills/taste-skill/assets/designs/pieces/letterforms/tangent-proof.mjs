export const meta={
  id:'tangent-proof',title:'Tangent proof',kind:'text',
  tags:['type design','curves','geometry'],
  use:'Show the changing angle of a tangent as it travels along a typeface’s actual contours.',
  interaction:'Pull sideways to inspect the curves. Tap or press Enter to trace a full circuit. Arrow keys move the handles.',
  ratio:1.55,
  defaults:{text:'Og',paper:'#d1e4ff',ink:'#173da4',accent:'#d33327',font:'Bodoni Moda, Georgia, serif',handle:1,duration:3980}
}
export function mount(root,p,api){
  const copy=String(p.text||'').trim().normalize('NFC')||meta.defaults.text
  api.css('button,canvas{display:block;width:100%;height:100%}button{background:none;border:none;padding:0;cursor:ew-resize;touch-action:pan-y}button:focus-visible{outline-offset:-4px}')
  const button=api.el('button',{type:'button','aria-label':'Trace the contours of '+copy},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},button),ctx=canvas.getContext('2d')
  const font='560 264px '+p.font
  const factor=Math.min(1.7,Math.max(.45,+p.handle||1))
  const outlines=new Map(),glyphs=[],rows=[]
  let zoom=1,state=.078
  function contours(ch){
    if(outlines.has(ch))return outlines.get(ch)
    const plate=api.el('canvas'),s=plate.getContext('2d',{willReadFrequently:true})
    s.font=font
    const m=s.measureText(ch),x=Math.ceil(m.actualBoundingBoxLeft)+3,y=Math.ceil(m.actualBoundingBoxAscent)+3
    const w=plate.width=Math.max(7,x+Math.ceil(m.actualBoundingBoxRight)+4)
    const h=plate.height=Math.max(7,y+Math.ceil(m.actualBoundingBoxDescent)+4)
    s.font=font;s.fillText(ch,x,y)
    const data=s.getImageData(0,0,w,h).data
    const inside=a=>data[a*4+3]>122
    const edges=new Map()
    // Trace oriented boundaries, keeping the inside of a stroke on the right.
    for(let i=w+1;i<w*(h-1);i++){
      if(!inside(i))continue
      if(!inside(i-w))edges.set(i,i+1)
      if(!inside(i+1))edges.set(i+1,i+1+w)
      if(!inside(i+w))edges.set(i+1+w,i+w)
      if(!inside(i-1))edges.set(i+w,i)
    }
    const loops=[]
    while(edges.size){
      const first=edges.keys().next().value
      const ring=[]
      let current=first
      while(edges.has(current)){
        ring.push([current%w-x,Math.floor(current/w)-y])
        const next=edges.get(current);edges.delete(current);current=next
      }
      if(ring.length<45||current!==first)continue
      const n=ring.length
      const points=ring.map((_,i)=>{
        let a=0,b=0
        for(let j=-4;j<=4;j++){const v=ring[(n+i+j)%n];a+=v[0];b+=v[1]}
        return [a/9,b/9]
      })
      loops.push(points)
    }
    loops.sort((a,b)=>b.length-a.length)
    const result={ch,loops,advance:m.width+12,asc:m.actualBoundingBoxAscent,desc:m.actualBoundingBoxDescent}
    outlines.set(ch,result);return result
  }
  function fit(w,h){
    if(!w||!h)return
    const d=Math.min(2.4,2048/w,1700/h)
    canvas.width=w*d;canvas.height=h*d
    glyphs.length=rows.length=0
    const limit=Math.max(420,711*Math.sqrt(w/h))
    for(const text of copy.split(/\r?\n/)){
      let row=[],width=0
      const flush=()=>{rows.push({row,width});row=[];width=0}
      for(const token of text.split(/(\s+)/)){
        const word=Array.from(token,contours)
        if(width&&token.trim()&&width+word.reduce((n,g)=>n+g.advance,0)>limit)flush()
        for(const letter of word){
          if(width>limit*1.14)flush()
          row.push({letter,x:width});width+=letter.advance
        }
      }
      flush()
    }
    const span=Math.max(90,...rows.map(r=>r.width))
    let height=0
    for(const r of rows){
      const asc=Math.max(120,...r.row.map(g=>g.letter.asc))
      const desc=Math.max(0,...r.row.map(g=>g.letter.desc))
      r.base=height+asc;r.asc=asc;r.desc=desc
      height+=asc+desc+78
    }
    height-=78
    zoom=Math.min(canvas.width/(span+138),canvas.height/(height+112))
    for(const row of rows){
      row.base-=height/2
      for(const {letter,x} of row.row)glyphs.push({...letter,x:x-row.width/2+6,y:row.base})
    }
    seek(state)
  }
  function line(x1,y1,x2,y2){
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()
  }
  function seek(t){
    state=t
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height)
    ctx.setTransform(zoom,0,0,zoom,canvas.width/2,canvas.height/2)
    ctx.font=font
    const hair=Math.max(.65,1.3/zoom)
    ctx.strokeStyle=p.ink;ctx.fillStyle=p.ink
    ctx.globalAlpha=.4;ctx.lineWidth=hair;ctx.setLineDash([5,4])
    for(const {width,asc,base,desc} of rows){
      for(const y of [base-asc,base,base+desc])line(-width/2-45,y,width/2+45,y)
    }
    ctx.setLineDash([])
    glyphs.forEach(({ch,x,y,advance,asc,desc})=>{
      ctx.lineWidth=hair;ctx.globalAlpha=.27
      line(x-6,y-asc-27,x-6,y+desc+27)
      line(x+advance-6,y-asc-27,x+advance-6,y+desc+27)
      ctx.globalAlpha=.155
      ctx.fillText(ch,x,y)
      ctx.lineWidth=Math.max(1.8,hair);ctx.globalAlpha=1
      ctx.strokeText(ch,x,y)
    })
    ctx.strokeStyle=p.accent;ctx.fillStyle=p.accent
    glyphs.forEach(({loops,x,y},g)=>{
      if(!loops.length)return
      ctx.save();ctx.translate(x,y)
      const curve=loops[0],n=curve.length
      const count=glyphs.length>5?1:3
      for(let k=0;k<count;k++){
        const a=Math.floor((t+g*.284+k/count+.023)*n)%n
        const point=j=>curve[(j+a+2*n)%n]
        const [u,v]=point(0),[u1,v1]=point(-9),[u2,v2]=point(9)
        const alpha=Math.atan2(v2-v1,u2-u1)
        const len=Math.min(n*.091,61)*factor
        const dx=Math.cos(alpha)*len,dy=Math.sin(alpha)*len
        ctx.lineWidth=Math.max(1,hair)
        line(u-dx,v-dy,u+dx,v+dy)
        for(const sign of [-1,1]){
          ctx.beginPath();ctx.arc(u+dx*sign,v+dy*sign,2.65,0,2*Math.PI);ctx.fill()
        }
        ctx.lineWidth=3.25;ctx.beginPath()
        const sweep=Math.floor(Math.min(n*.071,53))
        for(let j=-sweep;j<=sweep;j+=2)ctx.lineTo(...point(j))
        ctx.stroke()
        ctx.lineWidth=1.65;ctx.fillStyle=p.paper;ctx.fillRect(u-3.5,v-3.5,7,7);ctx.strokeRect(u-3.5,v-3.5,7,7);ctx.fillStyle=p.accent
      }
      ctx.restore()
    })
  }
  function play(){api.tween(p.duration,seek)}
  let grab=null,dragged=false
  api.on(button,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();dragged=false;grab={x:e.clientX,t:state}
    button.setPointerCapture(e.pointerId)
  })
  api.on(button,'pointermove',e=>{
    if(!grab||!e.isPrimary)return
    const dx=e.clientX-grab.x
    if(Math.abs(dx)>3)dragged=true
    if(dragged)seek(((grab.t+dx/Math.max(1,button.clientWidth))%1+1)%1)
  })
  api.on(button,'lostpointercapture',()=>{grab=null})
  api.on(button,'click',e=>{if(!e.detail||!dragged)play();dragged=false})
  api.on(button,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){api.stop();e.preventDefault();seek((1+state+(e.key==='ArrowRight'?.03:-.03))%1)}
  })
  api.resize(fit)
  root.ownerDocument.fonts?.load(font,copy).then(()=>{if(!api.signal.aborted){outlines.clear();fit(root.clientWidth,root.clientHeight)}}).catch(()=>{})
  return {seek,play}
}
