export const meta={
  id:'ligature-knot',title:'Ligature knot',kind:'text',
  tags:['monogram','ligature','interlace'],
  use:'Bind two initials into a cut-through monogram or lace neighboring pairs across a longer title.',
  interaction:'Pull sideways to loosen the knot. Tap the monogram or press Enter to tie it again.',
  ratio:1.26,
  defaults:{text:'CO',paper:'#f4ccd4',ink:'#37152e',accent:'#ba153a',font:'Bodoni Moda, Georgia, serif',overlap:.5,duration:2360}
}
export function mount(root,p,api){
  const copy=String(p.text||'').trim().normalize('NFC')||meta.defaults.text
  api.css('button,canvas{display:block;width:100%;height:100%}button{border:none;background:none;cursor:ew-resize;touch-action:pan-y;padding:0}button:focus-visible{outline-offset:-4px}')
  const button=api.el('button',{type:'button','aria-label':'Interlace '+copy},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},button),ctx=canvas.getContext('2d')
  const face='610 370px '+p.font
  const bind=Math.min(.67,Math.max(.18,+p.overlap||.5))
  const pairs=[]
  let zoom=1,state=1
  function letter(ch){
    const m=ctx.measureText(ch)
    const w=m.actualBoundingBoxLeft+m.actualBoundingBoxRight
    const h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent
    return {ch,w,h,x:m.actualBoundingBoxLeft-w/2,y:m.actualBoundingBoxAscent-h/2}
  }
  function fit(w,h){
    if(!w||!h)return
    const scale=Math.min(2.5,2120/w,1650/h)
    canvas.width=w*scale;canvas.height=h*scale
    ctx.font=face
    const rows=[],limit=Math.max(500,813*Math.sqrt(w/h))
    pairs.length=0
    for(const text of copy.split(/\r?\n/)){
      let row=[],width=0,height=0
      const emit=()=>{if(row.length)rows.push({row,width:width-34,height});row=[];width=0;height=0}
      for(const token of text.split(/\s+/)){
        const chars=Array.from(token)
        for(let i=0;i<chars.length;i+=2){
          const a=letter(chars[i]),b=chars[i+1]?letter(chars[i+1]):null
          const cw=a.w+(b?b.w-bind*Math.min(a.w,b.w):0)
          if(width&&width+cw>limit)emit()
          row.push({a,b,width:cw,x:width})
          width+=cw+34;height=Math.max(height,a.h,b?.h||0)
        }
        width+=23
      }
      emit()
    }
    const maxW=Math.max(90,...rows.map(r=>r.width))
    const total=rows.reduce((v,r)=>v+r.height+89,0)-89
    zoom=Math.min(canvas.width*.93/(maxW+84),canvas.height*.91/(total+100))
    let start=-total/2
    for(const {row,width,height} of rows){
      for(const item of row)pairs.push({...item,x:item.x-(width-23)/2+item.width/2,y:start+height/2})
      start+=height+89
    }
    seek(state)
  }
  function impression(g,x,y,angle,color){
    ctx.save()
    ctx.translate(x,y);ctx.rotate(angle)
    ctx.lineJoin='round';ctx.lineWidth=15
    ctx.strokeStyle=p.paper;ctx.strokeText(g.ch,g.x,g.y)
    ctx.fillStyle=color;ctx.fillText(g.ch,g.x,g.y)
    ctx.restore()
  }
  function seek(t){
    state=t
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height)
    ctx.setTransform(zoom,0,0,zoom,canvas.width/2,canvas.height/2)
    ctx.font=face
    pairs.forEach(({a,b,x,y,width},i)=>{
      const u=Math.max(0,Math.min(1,(t-.24*i/Math.max(1,pairs.length-1))/.76))
      const q=1-Math.pow(1-u,3)*Math.cos(5.8*u)
      const reach=Math.sin(Math.PI*u)**2
      const da=(i%2?-1:1)
      ctx.save();ctx.translate(x,y)
      if(!b){
        impression(a,0,0,-.17*(1-q),p.ink)
        ctx.save()
        ctx.beginPath();ctx.rect(-a.w/2-20,-a.h/2-12,a.w+40,a.h*(.15+.45*q));ctx.clip()
        impression(a,0,7*(1-q),-.17*(1-q),p.accent)
        ctx.restore();ctx.restore();return
      }
      const dx=(1-q)*Math.min(49,a.w*.23,b.w*.23)+reach*14
      const offset=da*(25*reach+14*(1-q))
      const turn=da*(.17*(1-q)-.14*reach)
      const left=()=>impression(a,(a.w-width)/2-dx,-offset,turn,p.ink)
      const right=()=>impression(b,(width-b.w)/2+dx,offset,-turn,p.accent)
      left();right()
      // The seam arcs through the open counter between the two crossings.
      const cross=da*(1-q)*.34*Math.min(a.h,b.h)
      ctx.beginPath()
      ctx.moveTo(-width,cross-57);ctx.bezierCurveTo(-width*.31,cross+21,width*.15,cross-14,width,cross+49)
      ctx.lineTo(width,da*610);ctx.lineTo(-width,da*610)
      ctx.closePath();ctx.clip()
      left()
      ctx.restore()
    })
  }
  function play(){api.tween(p.duration,seek)}
  let grip=null,didMove=false
  api.on(button,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();grip=e.clientX;didMove=false
    button.setPointerCapture(e.pointerId)
  })
  api.on(button,'pointermove',e=>{
    if(!e.isPrimary||grip==null)return
    const distance=Math.abs(e.clientX-grip)
    if(distance<3&&!didMove)return
    didMove=true;seek(.256*(1-Math.min(1,distance/Math.max(1,button.clientWidth*.35))))
  })
  api.on(button,'lostpointercapture',()=>{
    grip=null
    if(didMove){const start=state;api.tween(p.duration*.82,u=>seek(start+(1-start)*u))}
  })
  api.on(button,'click',e=>{if(!e.detail||!didMove)play();didMove=false})
  api.resize(fit)
  root.ownerDocument.fonts?.load(face,copy).then(()=>{if(!api.signal.aborted)fit(root.clientWidth,root.clientHeight)}).catch(()=>{})
  return {seek,play}
}
