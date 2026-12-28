export const meta={
  id:'folio-concertina', title:'Folio concertina', kind:'text',
  tags:['fold','perspective','publishing','paper'],
  use:'Unfold an exhibition name across the leaves of a printed concertina.',
  interaction:'Scrub to articulate the paper hinges or replay the opening.',
  ratio:1.75,
  defaults:{text:'FOLIO',paper:'#273beb',ink:'#161611',accent:'#fafaf0',font:'Archivo, Arial, sans-serif',duration:2060}
}

export function mount(root,p,api){
  const text=String(p.text??'').trim()||meta.defaults.text
  const sheet=api.el('canvas',{role:'img','aria-label':text},root)
  api.css('canvas{position:absolute;inset:0;width:100%;height:100%;background:var(--paper)}')
  const c=sheet.getContext('2d')
  const font='900 240px '+p.font
  const bound=x=>Math.max(0,Math.min(1,x))
  const leaves=6
  let t=api.reduced?1:.335,typeWidth,typeHeight,baseline,bearing,span,cap

  function sizeType(){
    c.font=font
    c.letterSpacing='-10px'
    const m=c.measureText(text)
    bearing=m.actualBoundingBoxLeft
    baseline=m.actualBoundingBoxAscent
    typeWidth=Math.max(1,m.actualBoundingBoxRight+bearing)
    typeHeight=Math.max(1,m.actualBoundingBoxDescent+baseline)
    span=Math.min(sheet.width*.935,sheet.height*typeWidth/typeHeight*.8)
    cap=Math.min(sheet.height*.49,span*typeHeight/typeWidth*1.52)
    seek(t)
  }
  function seek(progress){
    t=bound(progress)
    if(!span)return
    c.clearRect(0,0,sheet.width,sheet.height)
    // Both sides of a crease share a projected vertex, even during overshoot.
    const ends=[{x:0,y:0}]
    const step=span/leaves
    const depth=Math.min(step*.78,cap*.74)
    for(let i=0;i<leaves;i++){
      const time=bound((t-i*.068)/.605)
      const s=time*time*(3-2*time)
      const angle=(1-s)*(1.23-.13*Math.cos(i*1.9))-.12*Math.sin(Math.PI*s)**6
      const a=ends[i]
      const dir=i%2===0?-1:1
      ends.push({x:a.x+step*Math.cos(angle),y:a.y+depth*dir*Math.sin(angle)})
    }
    const midX=ends[leaves].x/2
    const ys=ends.map(a=>a.y)
    const midY=(Math.min(...ys)+Math.max(...ys))/2
    const border=Math.min(span*.054,cap*.17)
    const height=cap+2*border
    const printWidth=span-2*border
    c.save()
    c.translate(sheet.width/2-midX,sheet.height/2-midY)
    for(let i=0;i<leaves;i++){
      const a=ends[i],b=ends[i+1]
      const sx=(b.x-a.x)/step, sy=(b.y-a.y)/step
      c.save()
      c.transform(sx,sy,0,1,a.x,a.y)
      c.beginPath()
      c.rect(0,-height/2, step+(i===leaves-1?0:1/sx),height)
      c.clip()
      c.fillStyle=p.accent
      c.fillRect(-1,-height/2,step+6,height)
      c.save()
      c.translate(border-i*step,-cap/2)
      c.scale(printWidth/typeWidth,cap/typeHeight)
      c.fillStyle=p.ink
      c.fillText(text,bearing,baseline)
      c.restore()
      const shade=c.createLinearGradient(0,0,step,0)
      const strength=bound(Math.abs(sy)*1.75)
      shade.addColorStop(0,sy>0?'rgba(0,0,20,.05)':'rgba(0,0,20,.36)')
      shade.addColorStop(1,sy>0?'rgba(0,0,20,.175)':'rgba(0,0,20,.13)')
      c.globalAlpha=strength
      c.fillStyle=shade
      c.fillRect(0,-height/2,step+6,height)
      c.restore()
    }
    c.restore()
  }
  api.resize((w,h)=>{
    const d=Math.min(2,globalThis.devicePixelRatio||1,2400/Math.max(1,w,h))
    sheet.width=Math.max(1,Math.round(w*d))
    sheet.height=Math.max(1,Math.round(h*d))
    sizeType()
  })
  root.ownerDocument.fonts?.load(font,text).then(()=>{if(!api.signal.aborted)sizeType()}).catch(()=>{})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
