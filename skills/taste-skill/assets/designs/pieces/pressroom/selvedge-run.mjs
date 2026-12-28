export const meta={
  id:'selvedge-run',title:'Selvedge run',kind:'text',
  tags:['ribbon','fabric','fold'],
  use:'Carry a repeated headline along the front and back folds of a running ribbon.',
  interaction:'Pull sideways to feed the ribbon through its folds. Tap or use Enter to advance by one repeat.',
  ratio:1.75,defaults:{text:'ON THE MOVE',paper:'#37223f',ink:'#26162f',accent:'#dded66',font:'Archivo, Arial Black, sans-serif',duration:2380}
}

export function mount(root,p,api){
  api.css('canvas{display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y}canvas:active{cursor:grabbing}canvas:focus-visible{outline:2px solid var(--accent);outline-offset:-6px}')
  const sheet=api.el('canvas',{role:'button',tabindex:0,'aria-label':p.text+'. Advance the ribbon.'},root)
  const c=sheet.getContext('2d')
  const roll=document.createElement('canvas'), a=roll.getContext('2d')
  const word=String(p.text).replace(/\s+/gu,' ').trim()
  const type='900 200px '+p.font
  let w=0,h=0,repeat=0,width=0,travel=0,drag=null
  function weave(){
    if(!w||!h)return
    roll.width=repeat=Math.max(2,Math.round(.835*w))
    roll.height=width=Math.max(2,Math.round(Math.min(w*.171,h*.285)))
    a.fillStyle=p.accent;a.fillRect(0,0,repeat,width)
    a.font=type;a.textAlign='center';a.fillStyle=p.ink
    const m=a.measureText(word)
    const asc=m.actualBoundingBoxAscent||150,desc=m.actualBoundingBoxDescent||0
    const size=Math.min(.871*repeat/Math.max(1,m.width),.636*width/(asc+desc))
    a.save();a.translate(repeat/2,width/2);a.scale(size,size)
    a.fillText(word,0,(asc-desc)/2);a.restore()
    a.globalAlpha=.4
    for(const edge of [.041,.959])a.fillRect(0,Math.round(width*edge),repeat,Math.max(1,width*.008))
    a.fillStyle=p.paper;a.globalAlpha=.082
    for(let i=0;i<repeat;i+=3)a.fillRect(i,0,1,width)
    a.globalAlpha=1
    paint(travel)
  }
  function paint(value){
    travel=value
    if(!repeat)return
    c.fillStyle=p.paper;c.fillRect(0,0,w,h)
    const phase=Math.PI*2*value
    const foldLength=Math.min(.135*w,.246*h)
    const left=(w-repeat)/2,right=left+repeat
    const rise=Math.min(.16*h,.116*w)
    const shift=rise*.21*Math.sin(phase)
    const y0=.5*h+rise*.55+shift,y1=.5*h-rise*.55+shift
    const backLeft=y0+rise*1.14,backRight=y1-rise*1.14
    // Each run samples the same continuous bolt. The short reverse faces turn away from the light.
    function run(start,end,at,curve,shade){
      const samples=Math.max(12,Math.ceil((end-start)/3))
      for(let j=0;j<samples;j++){
        const u=j/samples,v=(j+1)/samples,x=start+(end-start)*u
        const dx=(end-start)/samples
        const y=curve(u),dy=curve(v)-y
        const src=((at+x-start+value*repeat)%repeat+repeat)%repeat
        c.setTransform(1,dy/dx,0,1,x,y-width*.5)
        const span=dx+.74,first=Math.min(repeat-src,span)
        c.drawImage(roll,src,0,first,width,0,0,first,width)
        if(first<span)c.drawImage(roll,0,0,span-first,width,first,0,span-first,width)
      }
      c.resetTransform()
      c.beginPath()
      for(let j=0;j<=samples;j++)c.lineTo(start+(end-start)*j/samples,curve(j/samples)-width*.5)
      for(let j=samples;j>=0;j--)c.lineTo(start+(end-start)*j/samples,curve(j/samples)+width*.5)
      c.closePath();c.fillStyle=shade;c.fill()
    }
    function under(x0,x1,a,b){
      const s=c.createLinearGradient(x0,0,x1,0)
      s.addColorStop(0,'rgba(22,9,24,'+a+')');s.addColorStop(1,'rgba(22,9,24,'+b+')')
      return s
    }
    const l=left+foldLength,r=right-foldLength
    run(-1,l,-1-l-foldLength,u=>backLeft+.52*rise*(1-u),under(-1,l,.055,.55))
    run(r,w+1,repeat+foldLength,u=>backRight-.52*rise*u,under(r,w+1,.55,.055))
    function turn(x,y,x2,y2){
      c.beginPath();c.moveTo(x,y-width/2);c.lineTo(x2,y2-width/2)
      c.lineTo(x2,y2+width/2);c.lineTo(x,y+width/2);c.closePath()
      c.fillStyle=p.accent;c.fill();c.fillStyle=under(x,x2,.75,.41);c.fill()
    }
    turn(left,y0,l,backLeft);turn(right,y1,r,backRight)
    const front=u=>y0+(y1-y0)*u+rise*Math.sin(u*Math.PI)*(.67*Math.sin(u*Math.PI*2+phase)-.26*Math.cos(phase))
    const silk=c.createLinearGradient(left,0,right,0)
    for(let j=0;j<=22;j++){
      const u=j/22
      const angle=Math.sin(u*Math.PI*2+phase-.32)
      silk.addColorStop(u,angle>0?'rgba(255,255,255,'+angle*.18+')':'rgba(24,12,22,'+(-angle)*.2+')')
    }
    run(left,right,0,front,silk)
    c.fillStyle='#ffffff76'
    for(const [x,y] of [[left,y0],[right,y1]])c.fillRect(x,y-width*.5,Math.max(.7,width*.009),width)
  }
  function seek(t){paint(t*t*(3-2*t))}
  function play(){drag=null;api.tween(p.duration,seek)}
  api.resize((a,b)=>{
    if(a<=0||b<=0)return
    const d=Math.min(devicePixelRatio||1,2,1540/Math.max(a,b))
    sheet.width=w=Math.max(1,Math.round(a*d));sheet.height=h=Math.max(1,Math.round(b*d))
    weave()
  })
  document.fonts.load(type,word).then(()=>{if(!api.signal.aborted)weave()}).catch(()=>{})
  api.on(sheet,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop();sheet.setPointerCapture(e.pointerId)
    drag={from:travel,x:e.clientX,span:sheet.getBoundingClientRect().width*.835,moved:false}
  })
  api.on(sheet,'pointermove',e=>{
    if(!drag||!e.isPrimary)return
    const dist=e.clientX-drag.x
    if(!drag.moved&&Math.abs(dist)<3)return
    drag.moved=true;paint(drag.from-dist/drag.span)
  })
  function release(e){
    if(!drag||!e.isPrimary)return
    const tap=!drag.moved&&e.type==='pointerup'
    drag=null
    if(tap){play();return}
    const from=travel,to=Math.round(travel)
    api.tween(740,t=>paint(from+(to-from)*(1-(1-t)**3)))
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(sheet,name,release)
  api.on(sheet,'keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();play()}})
  return {seek,play}
}
