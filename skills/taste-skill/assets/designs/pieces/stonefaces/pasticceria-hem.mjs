export const meta={
  id:'pasticceria-hem',title:'Pasticceria hem',kind:'text',
  tags:['awning','valance','shopfront','fabric'],
  use:'Letter the scalloped hem of a striped shop awning.',
  interaction:'Pull the hem up or down. Tap the awning or press Enter to wind and release it. Up and Down adjust the drop.',
  ratio:1.55,
  defaults:{text:'Gelato',paper:'#fff4d2',ink:'#193f32',accent:'#d5422c',font:'Fraunces, Georgia, serif',duration:3400}
}

export function mount(root,p,api) {
  const title=String(p.text||'').trim().replace(/\s+/g,' ')||'Gelato'
  api.css('button{position:absolute;inset:0;background:none;border:0;padding:0;cursor:ns-resize;touch-action:pan-x;outline-offset:-4px!important}canvas{display:block;width:100%;height:100%}')
  const awning=api.el('button',{type:'button','aria-label':'Roll the '+title+' awning'},root)
  const c=api.el('canvas',{'aria-hidden':'true'},awning).getContext('2d')
  const hem=api.el('canvas'), f=hem.getContext('2d'), face='750 175px '+p.font
  let W,H,drop,repeat,depth,n,phase=0,amount=0,pull
  const clamp=x=>Math.max(0,Math.min(1,x))
  const ease=x=>clamp(x)**2*(3-2*clamp(x))
  function label(w,h){
    if(!w||!h)return
    const px=Math.min(2,1792/w,1450/h)
    W=c.canvas.width=Math.max(1,Math.round(w*px));H=c.canvas.height=Math.max(1,Math.round(h*px))
    n=2*Math.max(2,Math.min(7,Math.round(2.4*W/H)))+1
    repeat=W/n;depth=Math.min(repeat*.42,H*.092)
    drop=Math.min(H*.372,W*.378)
    hem.width=W;hem.height=Math.ceil(drop+depth+2)
    function scallops(y){
      f.beginPath();f.moveTo(0,y)
      for(let i=0;i<n;i++){
        const x=i*repeat
        f.bezierCurveTo(x+.134*repeat,y+1.29*depth,x+.866*repeat,y+1.29*depth,x+repeat,y)
      }
    }
    scallops(drop);f.lineTo(W,0);f.lineTo(0,0);f.closePath()
    f.fillStyle=p.paper;f.fill()
    f.save();f.clip()
    for(let i=0;i<n;i++){
      const shade=f.createLinearGradient(i*repeat,0,(i+1)*repeat,0)
      for(const [x,a] of [[0,'#52320d10'],[.11,'#ffffff00'],[.45,'#ffffff27'],[.88,'#ffffff00'],[1,'#52320d12']])shade.addColorStop(x,a)
      f.fillStyle=shade;f.fillRect(i*repeat,0,repeat+.4,hem.height)
    }
    for(const [y,l] of [[.06,.107],[.25,.04]]){
      scallops(drop-depth*y);f.strokeStyle=p.accent;f.lineWidth=depth*l;f.stroke()
    }
    f.fillStyle=p.accent;f.fillRect(0,depth*.13,W,depth*.043)
    f.fillStyle=p.ink;f.font=face
    const glyphs=Array.from(title)
    const limit=Math.max(7,Math.round(Math.sqrt(2.25*glyphs.length*W/drop)))
    const rows=[]
    for(let i=0;i<glyphs.length;){
      while(glyphs[i]===' ')i++
      if(i>=glyphs.length)break
      let j=Math.min(i+limit,glyphs.length)
      if(j<glyphs.length&&glyphs[j]!==' '){
        const edge=glyphs.lastIndexOf(' ',j)
        if(edge-i>limit*.44)j=edge
      }
      rows.push(glyphs.slice(i,j).join(''));i=j
    }
    const metrics=rows.map(s=>f.measureText(s)),height=drop*.736/rows.length
    const asc=Math.max(...metrics.map(m=>m.actualBoundingBoxAscent)),desc=Math.max(...metrics.map(m=>m.actualBoundingBoxDescent))
    const span=Math.max(1,...metrics.map(m=>m.actualBoundingBoxLeft+m.actualBoundingBoxRight))
    const dx=Math.min(W*.753/span,height*1.35/Math.max(1,asc+desc)),dy=Math.min(height*.92/Math.max(1,asc+desc),dx*1.55)
    for(const [i,s] of rows.entries()){
      const m=metrics[i]
      f.save();f.translate(W/2,drop*.526+(i-(rows.length-1)/2)*height)
      f.scale(dx,dy);f.fillText(s,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,(asc-desc)/2);f.restore()
    }
    // A matched pair of small painted cherries acts as a traditional sign painter's stop.
    const inset=(W-dx*span)/4,r=Math.min(inset*.39,drop*.081)
    for(const side of [1,-1]){
      f.save();f.translate(side===1?inset:W-inset,drop*.546);f.scale(side*r,r)
      f.beginPath();f.moveTo(-.92,.52);f.quadraticCurveTo(.72,-1,.22,-2.16);f.quadraticCurveTo(.94,-.77,1.04,.98)
      f.strokeStyle=p.ink;f.lineWidth=.15;f.stroke()
      f.beginPath();f.ellipse(-.75,-1.69,1.04,.378,-.52,0,2*Math.PI);f.fillStyle=p.ink;f.fill()
      for(const [x,y] of [[-.94,.58],[.99,1.02]]){
        f.beginPath();f.ellipse(x,y,.94,1,.34,0,2*Math.PI);f.fillStyle=p.accent;f.fill()
        f.beginPath();f.arc(x-.28,y-.29,.148,0,2*Math.PI);f.fillStyle=p.paper;f.fill()
      }
      f.restore()
    }
    f.restore()
    seek(phase)
  }
  function show(lift,wave=0,a=0){
    amount=lift
    if(!W)return
    c.fillStyle=p.ink;c.fillRect(0,0,W,H)
    c.save();c.transform(1,0,-.64,1,W*.4,0)
    c.fillStyle='#fffbda17';c.fillRect(.31*W,0,.24*W,H);c.fillRect(.57*W,0,.028*W,H)
    c.fillRect(.8*W,0,.47*W,H);c.restore()
    for(const x of [W*.16,W*.5,W*.84]){
      c.fillStyle='#19191280';c.fillRect(x-.021*W,0,.042*W,H)
      c.fillStyle='#dfb76d';c.fillRect(x-.013*W,0,.003*W,H)
    }
    const base=H*.59-drop*.46-lift*H*.33
    const y=x=>base+wave*depth*Math.sin(2.2*Math.PI*x/W-a)
    const shadow=c.createLinearGradient(0,base+drop*.52,0,base+drop+depth*2.08)
    shadow.addColorStop(0,'#0c0907d1');shadow.addColorStop(1,'#0c090700')
    c.fillStyle=shadow;c.fillRect(0,0,W,H)
    // Project the canvas seams towards one point above the shop.
    for(let i=-n;i<2*n;i++){
      const x=i*repeat,b=x+repeat
      const end=x=>W/2+(x-W/2)*(.72+.2*lift)
      c.fillStyle=i%2?p.paper:p.accent
      c.beginPath();c.moveTo(end(x)-.6,0);c.lineTo(end(b)+.6,0)
      for(let j=8;j>=0;j--){
        const pos=x+j*repeat/8
        c.lineTo(pos+(j===8?.72:-.72),y(pos)+2)
      }
      c.closePath();c.fill()
    }
    const wash=c.createLinearGradient(0,0,0,Math.max(1,base))
    wash.addColorStop(0,'#44251434');wash.addColorStop(.8,'#fffedc12');wash.addColorStop(1,'#fffccc38')
    c.fillStyle=wash;c.fillRect(0,0,W,Math.max(0,base-depth*Math.abs(wave)))
    if(Math.abs(wave)<.002)c.drawImage(hem,0,Math.round(base))
    else{
      const width=Math.max(1,Math.ceil(W/230))
      for(let x=0;x<W;x+=width){
        c.drawImage(hem,x,0,width,hem.height,x,y(x+width/2),width,hem.height)
      }
    }
  }
  function seek(t){
    phase=t
    const lift=ease(t/.416)-ease((t-.477)/.40)
    const wave=Math.sin(t*Math.PI)**2*(.49+.51*Math.cos(t*Math.PI*4))
    show(lift,.29*wave,12*t)
  }
  function play(){api.tween(p.duration,seek)}
  api.on(awning,'pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    api.stop();pull={y:e.clientY,h:awning.clientHeight,start:amount,id:e.pointerId,moved:false}
    awning.setPointerCapture(e.pointerId)
  })
  api.on(awning,'pointermove',e=>{
    if(!pull||pull.id!==e.pointerId)return
    const diff=pull.y-e.clientY
    if(!pull.moved&&Math.abs(diff)<4)return
    pull.moved=true
    show(clamp(pull.start+diff/(pull.h*.33)))
  })
  api.on(awning,'pointerup',e=>{if(pull?.id===e.pointerId){const moved=pull.moved;pull=null;if(!moved)play()}})
  api.on(awning,'lostpointercapture',()=>{pull=null})
  api.on(awning,'click',e=>{if(!e.detail)play()})
  api.on(awning,'keydown',e=>{
    if(!['ArrowUp','ArrowDown'].includes(e.key))return
    e.preventDefault();api.stop();show(clamp(amount+(e.key==='ArrowUp'?.125:-.125)))
  })
  api.resize(label)
  root.ownerDocument.fonts?.load(face,title).then(()=>{if(!api.signal.aborted)label(root.clientWidth,root.clientHeight)}).catch(()=>{})
  return {seek,play}
}
