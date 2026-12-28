export const meta={
  id:'reed-projection',title:'Reed projection',kind:'text',
  tags:['glass','caustics','refraction'],
  use:'Cast a title and an oval of stage light through a sheet of reeded glass.',
  interaction:'Slide across the glass to change the projection angle. Tap or use Enter to traverse the screen.',
  ratio:1.75,defaults:{text:'Vowel',paper:'#181630',ink:'#fcf4ec',accent:'#7057cb',font:'Bodoni Moda, Georgia, serif',duration:2650}
}

export function mount(root,p,api){
  api.css('canvas{display:block;width:100%;height:100%;cursor:ew-resize;touch-action:pan-y}canvas:focus-visible{outline:2px solid var(--ink);outline-offset:-6px}')
  const glass=api.el('canvas',{role:'button',tabindex:0,'aria-label':p.text+'. Move the projection.'},root)
  const c=glass.getContext('2d')
  const film=document.createElement('canvas'), f=film.getContext('2d')
  const word=String(p.text).replace(/\s+/gu,' ').trim()
  const type='600 200px '+p.font
  let w=0,h=0,angle=-.52,size=0,baseline=0,period=0,flute=null
  function optics(){
    if(!w||!h) return
    f.font=type
    const m=f.measureText(word)
    const asc=m.actualBoundingBoxAscent||165, desc=m.actualBoundingBoxDescent||0
    size=Math.min(.812*w/Math.max(1,m.width),.58*h/(asc+desc))
    baseline=(asc-desc)*size/2
    period=Math.max(5,Math.min(w/18.5,h*.112,Math.max(12,155*size*.26)))
    // Build the specular profile once per size. The light falls on the left wall of each reed.
    const rib=document.createElement('canvas')
    rib.width=Math.ceil(period);rib.height=1
    const rc=rib.getContext('2d')
    const gloss=rc.createLinearGradient(0,0,rib.width,0)
    for(const [t,col] of [[0,'#00061647'],[.057,'#00051893'],[.089,'#00051846'],[.15,'#ffffff14'],[.23,'#ffffff28'],[.46,'#ffffff00'],[.85,'#00031321'],[.94,'#ffffff28'],[1,'#ffffff03']])gloss.addColorStop(t,col)
    rc.fillStyle=gloss;rc.fillRect(0,0,rib.width,1)
    flute=rib
    paint(angle)
  }
  function paint(value){
    angle=value
    if(!flute)return
    f.fillStyle=p.paper; f.fillRect(0,0,w,h)
    f.save()
    f.translate(w*(.48+.358*value),h*(.53-.15*value)); f.rotate(-.53)
    f.fillStyle=p.accent
    f.beginPath(); f.ellipse(0,0,.49*w,.335*h,0,0,Math.PI*2);f.fill()
    f.restore()
    f.save()
    f.font=type;f.textAlign='center'; f.fillStyle=p.ink
    f.translate(w*(.5+.029*value),h*.49+baseline);f.scale(size,size)
    f.fillText(word,0,0)
    f.restore()
    c.fillStyle=p.paper; c.fillRect(0,0,w,h)
    const phase=period*(value*.62-.5)
    const step=Math.max(1,Math.floor(period/22))
    for(let i=0;i<w;i+=step){
      const frac=(i-phase)/period
      const r=frac-Math.floor(frac)-.5
      const bend=.34+.17*Math.sin(Math.PI*(i/w-.38*value))
      const dx=period*(r*bend+.051*Math.sin(2*Math.PI*r)+value*.29*(1-4*r*r))
      const dy=h*.023*(1-4*r*r)*value
      const sample=Math.min(w-step,Math.max(0,i-dx))
      c.drawImage(film,sample,0,step,h,i,dy-Math.abs(dy),step,h+2*Math.abs(dy))
    }
    for(let x=phase-period;x<w;x+=period){
      c.drawImage(flute,Math.round(x),0,Math.round(x+period)-Math.round(x),h)
    }
  }
  function seek(t){paint(-.52*Math.cos(2*Math.PI*t)-.79*Math.sin(2*Math.PI*t))}
  function play(){api.tween(p.duration,seek)}
  api.resize((width,height)=>{
    if(width<=0||height<=0)return
    const d=Math.min(devicePixelRatio||1,2,1520/Math.max(width,height))
    film.width=glass.width=w=Math.max(1,Math.round(width*d))
    film.height=glass.height=h=Math.max(1,Math.round(height*d))
    optics()
  })
  document.fonts.load(type,word).then(()=>{if(!api.signal.aborted) optics()}).catch(()=>{})
  api.on(glass,'pointermove',e=>{
    if(api.reduced)return
    const r=glass.getBoundingClientRect()
    api.stop();paint(Math.max(-1,Math.min(1,2*(e.clientX-r.left)/r.width-1)))
  })
  api.on(glass,'pointerleave',()=>{
    const from=angle
    api.tween(740,t=>paint(-.52+(from+.52)*(1-t)**3))
  })
  api.on(glass,'click',play)
  api.on(glass,'keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();play()}})
  return {seek,play}
}
