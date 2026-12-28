export const meta={
  id:'volume-of-air',title:'Volume of air',kind:'text',
  tags:['leading','gravity','compression','two lines'],
  use:'Drop a solid title onto a second line of type that buckles and pushes back.',
  interaction:'Press Enter or tap to release the weight. Use Up or Down to change the pressure.',
  ratio:1.55,
  defaults:{text:'HEAVY AIR',font:'Archivo, Arial, sans-serif',paper:'#f3f5ed',ink:'#131614',accent:'#1939ea',duration:3100}
}

export function mount(root,p,api){
  const copy=String(p.text??'').trim()||meta.defaults.text
  let lines=copy.split(/\n+/u).map(s=>s.trim()).filter(Boolean)
  if(lines.length===1)lines=copy.split(/\s+/u)
  if(lines.length===1){
    const units=Intl.Segmenter?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(copy),s=>s.segment):Array.from(copy)
    const cut=Math.ceil(units.length/2)
    lines=[units.slice(0,cut).join(''),units.slice(cut).join('')||copy]
  }
  const upper=lines[0],lower=lines.slice(1).join(' ')
  api.css('button{display:block;width:100%;height:100%;border:0;background:none;padding:0;cursor:ns-resize}canvas{display:block;width:100%;height:100%}button:focus-visible{outline-offset:-6px}')
  const control=api.el('button',{type:'button','aria-label':copy+' — release the weight'},root)
  const sheet=api.el('canvas',{'aria-hidden':'true'},control),g=sheet.getContext('2d')
  const plates=[api.el('canvas'),api.el('canvas')]
  const fonts=['900 240px '+p.font,'260 240px '+p.font]
  let w=0,h=0,clock=0,box
  function compose(){
    if(!w||!h||api.signal.aborted)return
    const aspect=plates.map((c,i)=>{
      const s=c.getContext('2d'),text=i?lower:upper
      s.font=fonts[i]
      const b=s.measureText(text),width=Math.max(1,b.actualBoundingBoxLeft+b.actualBoundingBoxRight)
      const height=Math.max(1,b.actualBoundingBoxAscent+b.actualBoundingBoxDescent)
      c.width=Math.min(2200,Math.ceil(w));c.height=Math.min(920,Math.ceil(h*.8))
      s.scale((c.width-2)/width,(c.height-2)/height)
      s.font=fonts[i];s.fillStyle=i?p.accent:p.ink
      s.fillText(text,b.actualBoundingBoxLeft+width/Math.max(1,c.width-2),b.actualBoundingBoxAscent+height/Math.max(1,c.height-2))
      return width/height
    })
    const width=Math.round(Math.min(w*.91,h*.8*Math.max(1.45,Math.sqrt(aspect[0]*aspect[1]))))
    const height=Math.min(h*.83,width*(1/aspect[0]+1/aspect[1])*1.63)
    box={width,height,x:Math.round((w-width)/2),y:(h-height)/2}
    seek(clock)
  }
  function seek(t){
    clock=t
    if(!box)return
    const {x,y,width,height}=box,step=Math.max(1,Math.floor(width/650))
    const fall=Math.min(1,t/.315),after=Math.max(0,t-.315)
    const recovery=Math.min(1,after/.685)
    const impact=Math.exp(-after*6.6)*Math.sin(24*after)
    const compression=fall*fall*(1-recovery*recovery*(3-2*recovery))
    const depth=.395+.315*compression-.128*impact*(1-recovery)
    const tilt=.084*(1-fall*fall)+.04*impact+.084*recovery**3
    g.clearRect(0,0,w,h)
    // The upper plate stays rigid. The displacement of the thin line reaches its ends late.
    const top=y+height*.065*compression
    const gap=height*.021
    g.save()
    g.transform(1,-2*tilt*height/Math.max(1,width),0,1,x,top+tilt*height)
    g.drawImage(plates[0],0,0,width,(depth-.065*compression)*height)
    g.restore()
    for(let i=0;i<width;i+=step){
      const size=Math.min(step,width-i),u=(i+size/2)/width
      const delay=Math.abs(u-.5)*.19,local=Math.max(0,after-delay)
      const wave=Math.sin(28*local)*Math.exp(-local*6.5)*Math.sin(Math.PI*u)*(1-recovery)
      const rise=height*(depth+tilt*(1-2*u)+.14*Math.max(0,wave))+gap
      const lo=Math.max(height*.155,Math.min(height*.887,rise))
      const c=plates[1]
      g.drawImage(c,i*c.width/width,0,size*c.width/width,c.height,x+i,y+lo,size,height-lo)
    }
  }
  function play(){api.tween(p.duration,seek)}
  api.on(control,'click',play)
  api.on(control,'keydown',e=>{
    if(!['ArrowUp','ArrowDown'].includes(e.key))return
    e.preventDefault();api.stop()
    seek(Math.max(0,Math.min(.315,Math.min(.315,clock)+(e.key==='ArrowDown'?.035:-.035))))
  })
  api.resize((a,b)=>{
    const d=Math.min(2,2400/Math.max(1,a,b))
    w=sheet.width=Math.round(a*d);h=sheet.height=Math.round(b*d);compose()
  })
  const fontsLoaded=root.ownerDocument.fonts
  if(fontsLoaded)Promise.all(fonts.map(f=>fontsLoaded.load(f,copy))).then(compose,()=>{})
  return {seek,play}
}
