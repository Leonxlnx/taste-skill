export const meta={
  id:'counter-punch',title:'Counter punch',kind:'text',
  tags:['negative space','die cutting','pop'],
  use:'Pop the inner shapes of heavy letters out of a printed name and snap them back into their sockets.',
  interaction:'Tap a letter or press Enter to eject the counters. Use the arrow keys to inspect their flight.',
  ratio:1.75,
  defaults:{text:'BOP',paper:'#ffd932',ink:'#171416',accent:'#6943e5',font:'Archivo, Arial Black, sans-serif',lift:1,duration:1850}
}
export function mount(root,p,api){
  const copy=String(p.text||'').trim().normalize('NFC')||meta.defaults.text
  api.css('button,canvas{display:block;width:100%;height:100%}button{border:0;background:transparent;padding:0;cursor:pointer}button:focus-visible{outline-offset:-4px}')
  const button=api.el('button',{type:'button','aria-label':'Lift the counters of '+copy},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},button),ctx=canvas.getContext('2d')
  const font='900 252px '+p.font
  const types=new Map(),plates=[],pieces=[]
  const lift=Math.max(.35,Math.min(1.45,+p.lift||1))
  let state=api.reduced?1:.415,focus=0,zoom=1
  function letter(ch){
    if(types.has(ch))return types.get(ch)
    const plate=api.el('canvas'),g=plate.getContext('2d',{willReadFrequently:true})
    g.font=font
    const m=g.measureText(ch),x=Math.ceil(m.actualBoundingBoxLeft)+4,y=Math.ceil(m.actualBoundingBoxAscent)+4
    const w=plate.width=Math.max(9,Math.ceil(m.actualBoundingBoxRight+x)+5)
    const h=plate.height=Math.max(9,Math.ceil(m.actualBoundingBoxDescent+y)+5)
    g.font=font;g.fillStyle=p.ink;g.fillText(ch,x,y)
    const data=g.getImageData(0,0,w,h).data,n=w*h
    const map=new Uint8Array(n),queue=new Int32Array(n)
    for(let i=0;i<n;i++)map[i]=data[i*4+3]>125?1:0
    const counters=[]
    // Only enclosed components of unprinted paper qualify as counters.
    for(let start=0;start<n;start++){
      if(map[start])continue
      let length=1,left=w,top=h,right=0,bottom=0
      queue[0]=start;map[start]=2
      for(let j=0;j<length;j++){
        const a=queue[j],u=a%w,v=Math.floor(a/w)
        left=Math.min(left,u);right=Math.max(right,u)
        top=Math.min(top,v);bottom=Math.max(bottom,v)
        if(u&&map[a-1]===0){queue[length++]=a-1;map[a-1]=2}
        if(u<w-1&&map[a+1]===0){queue[length++]=a+1;map[a+1]=2}
        if(v&&map[a-w]===0){queue[length++]=a-w;map[a-w]=2}
        if(v<h-1&&map[a+w]===0){queue[length++]=a+w;map[a+w]=2}
      }
      if(!left||length<65)continue
      const piece=api.el('canvas')
      piece.width=right-left+1;piece.height=bottom-top+1
      const c=piece.getContext('2d'),im=c.createImageData(piece.width,piece.height)
      for(let i=0;i<length;i++){
        const a=queue[i],u=a%w-left,v=Math.floor(a/w)-top
        im.data[(v*piece.width+u)*4+3]=255-data[a*4+3]
      }
      c.putImageData(im,0,0)
      c.globalCompositeOperation='source-in';c.fillStyle=p.accent;c.fillRect(0,0,piece.width,piece.height)
      counters.push({x:left+piece.width/2,y:top+piece.height/2,piece})
    }
    // A solid character takes a round punch at its widest stem.
    if(!counters.length&&ch.trim()){
      const dist=new Float32Array(n)
      for(let a=w+1;a<n-w-1;a++)if(map[a]===1)dist[a]=Math.min(dist[a-1]+1,dist[a-w]+1,dist[a-w-1]+1.414,dist[a-w+1]+1.414)
      let best=0,radius=0
      for(let a=n-w-2;a>w;a--)if(map[a]===1){
        const d=dist[a]=Math.min(dist[a],dist[a+1]+1,dist[a+w]+1,dist[a+w-1]+1.414,dist[a+w+1]+1.414)
        if(d>radius){best=a;radius=d}
      }
      const u=best%w,v=Math.floor(best/w),r=radius*.69
      if(r>2){
        g.globalCompositeOperation='destination-out'
        g.beginPath();g.arc(u,v,r,0,2*Math.PI);g.fill()
        counters.push({x:u,y:v,r})
      }
    }
    const result={plate,x,y,advance:m.width,counters}
    types.set(ch,result);return result
  }
  function arrange(w,h){
    if(!w||!h)return
    const d=Math.min(2,2048/w,1800/h)
    canvas.width=w*d;canvas.height=h*d
    pieces.length=plates.length=0
    const lines=[],limit=Math.max(565,905*Math.sqrt(w/h))
    for(const text of copy.split(/\r?\n/)){
      let row=[],width=0
      const emit=()=>{lines.push({row,width});row=[];width=0}
      for(const token of text.split(/(\s+)/)){
        const chars=Array.from(token,letter)
        if(token.trim()&&width&&width+chars.reduce((v,ch)=>v+ch.advance,0)>limit)emit()
        for(const glyph of chars){
          if(width>limit*1.25)emit()
          row.push({glyph,at:width});width+=glyph.advance+3
        }
      }
      emit()
    }
    const span=Math.max(80,...lines.map(l=>l.width))
    zoom=Math.min(canvas.width*.884/span,canvas.height/(lines.length*295+125*lift))
    lines.forEach(({row,width},line)=>{
      const base=(line-(lines.length-1)/2)*295+85
      row.forEach(({glyph,at})=>{
        const x=at-width/2-glyph.x,y=base-glyph.y
        plates.push({x,y,plate:glyph.plate})
        for(const c of glyph.counters)pieces.push({...c,x:x+c.x,y:y+c.y,sign:c.y<glyph.plate.height*.47?-1:c.y>glyph.plate.height*.55?1:pieces.length%2?1:-1})
      })
    })
    seek(state)
  }
  const clamp=x=>Math.min(1,Math.max(0,x))
  function seek(t){
    state=t
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height)
    ctx.setTransform(zoom,0,0,zoom,canvas.width*.5,canvas.height*.5)
    for(const {plate,x,y} of plates)ctx.drawImage(plate,x,y)
    pieces.forEach(({piece,x,y,r,sign},i)=>{
      const order=(i-focus+pieces.length)%pieces.length
      const u=clamp((t-.35*order/Math.max(1,pieces.length-1))/.65)
      const bounce=Math.sin(Math.PI*clamp(u*1.26))**1.25+.083*Math.sin(Math.PI*clamp((u-.795)*4.88))
      const turn=i%2?1:-1
      ctx.save()
      ctx.translate(x+turn*27*Math.sin(2*Math.PI*u)*bounce,y+sign*116*lift*bounce)
      ctx.rotate(turn*bounce*.46)
      const s=.82+.275*bounce
      ctx.scale(s,s)
      if(piece)ctx.drawImage(piece,-piece.width/2,-piece.height/2)
      else{ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fillStyle=p.accent;ctx.fill()}
      ctx.restore()
    })
  }
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',e=>{
    focus=0
    if(e.detail){
      const bounds=button.getBoundingClientRect()
      const x=((e.clientX-bounds.left)/bounds.width-.5)*canvas.width/zoom
      const y=((e.clientY-bounds.top)/bounds.height-.5)*canvas.height/zoom
      let best=Infinity
      pieces.forEach((v,i)=>{const d=Math.hypot(v.x-x,v.y-y);if(d<best){best=d;focus=i}})
    }
    play()
  })
  api.on(button,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();api.stop();seek(clamp(state+(e.key==='ArrowRight'?.05:-.05)))}
  })
  api.resize(arrange)
  root.ownerDocument.fonts?.load(font,copy).then(()=>{if(!api.signal.aborted){types.clear();arrange(root.clientWidth,root.clientHeight)}}).catch(()=>{})
  return {seek,play}
}
