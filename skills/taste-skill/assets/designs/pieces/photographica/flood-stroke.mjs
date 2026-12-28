export const meta={
  id:'flood-stroke',title:'Flood stroke',kind:'component',
  tags:['graphics','poster','screen printing','ink'],
  use:'Pull a colour separation across a pale impression, then lift the finished edition away.',
  interaction:'Drag the wooden rail across a print. Click to finish the stroke or start a fresh impression. Arrows move the blade.',
  ratio:1.04,
  defaults:{paper:'#1a3335',ink:'#080f18',accent:'#155085',font:'Archivo, sans-serif',
    images:['@prints/5','@prints/9','@prints/10','@prints/2'],duration:1900}
}

export function mount(root,p,api){
  api.css(`
    .bench{display:block;width:100%;height:100%;touch-action:pan-y;cursor:ew-resize}
    .bench:focus-visible{outline:2px solid #fff;outline-offset:-5px}
  `)
  const view=api.el('canvas',{class:'bench',tabindex:'0',role:'slider','aria-label':'Ink coverage. Enter prints the next sheet.','aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':'73'},root)
  const g=view.getContext('2d')
  const count=Math.max(1,p.images.length)
  let W=1,H=1,pw=1,now=.73,index=0,lift=0,grab=null
  const proofs=p.images.map(src=>{
    const f=api.el('img',{alt:''})
    const full=api.el('canvas'),pale=api.el('canvas')
    api.on(f,'load',()=>{
      full.width=pale.width=880;full.height=pale.height=1100
      const k=Math.max(880/f.naturalWidth,1100/f.naturalHeight)
      const w=f.naturalWidth*k,h=f.naturalHeight*k
      full.getContext('2d').drawImage(f,(880-w)/2,(1100-h)/2,w,h)
      const dry=pale.getContext('2d')
      dry.fillStyle='#f7f7f4';dry.fillRect(0,0,880,1100)
      dry.filter='grayscale(1)';dry.globalAlpha=.22;dry.drawImage(full,0,0)
      draw(now,lift)
    })
    f.src=src;return {full,pale}
  })
  // The rounded ash grip, central aluminium channel, rubber and screws
  // are one object. Keep its long grain and specular lines at print scale.
  const tool=api.el('canvas'),b=tool.getContext('2d')
  tool.width=204;tool.height=1440
  function strip(x,w,colors,r){
    const fill=b.createLinearGradient(x,0,x+w,0)
    colors.forEach((v,i)=>fill.addColorStop(i/(colors.length-1),v))
    b.beginPath();b.roundRect(x,12,w,1416,r);b.fillStyle=fill;b.fill()
  }
  strip(110,69,['#0d1414','#171c1a','#080a0b','#37413a','#101615'],4)
  strip(46,102,['#443b30','#8c8a83','#e2e1d7','#8f959a','#e4e6ea','#82837e','#dbdcd8','#575650'],9)
  strip(26,86,['#5a2510','#a85321','#d58448','#eeaf70','#dc985e','#bb6d37','#964824','#351b0b'],21)
  b.save();b.clip()
  for(let i=0;i<110;i++){
    const x=24+(i*43.74)%91
    b.beginPath();b.moveTo(x,0);b.bezierCurveTo(x+(i%7)-2,440,x-(i%10),863,x+(i%5),1440)
    b.strokeStyle=i%4?'rgba(75,29,5,.11)':'rgba(255,244,206,.24)'
    b.lineWidth=.39+(i%3)*.33;b.stroke()
  }
  b.restore()
  for(let j=0;j<5;j++){
    const y=95+313*j
    b.beginPath();b.arc(130,y,10,0,Math.PI*2);b.fillStyle='#32312b';b.fill()
    const screw=b.createLinearGradient(124,y-5,136,y+5)
    screw.addColorStop(0,'#fcfcf8');screw.addColorStop(1,'#85858a')
    b.beginPath();b.arc(130,y,8,0,Math.PI*2);b.fillStyle=screw;b.fill()
    b.save();b.translate(130,y);b.rotate(j*2.7+.3);b.fillStyle=p.ink;b.fillRect(-6,-1.2,12,2.4);b.restore()
  }
  function draw(value,raise=0){
    now=value;lift=raise
    view.setAttribute('aria-valuenow',String(Math.round(value*100)))
    pw=Math.max(1,Math.min(W*.78,H*.644))
    g.clearRect(0,0,W,H)
    g.save();g.translate(W*.5,H*.5);g.scale(pw,pw)
    g.rotate(-.048)
    const page=proofs[index]
    if(raise>0){
      const beneath=proofs[(index+1)%count]
      if(beneath?.pale.width===880)g.drawImage(beneath.pale,-.5,-.625,1,1.25)
    }
    g.save();g.translate(0,-raise*1.52);g.rotate(-raise*.09)
    g.fillStyle='rgba(0,0,0,.26)';g.fillRect(-.51,-.61,1.016,1.262)
    g.fillStyle='#f8f8f7';g.fillRect(-.5,-.625,1,1.25)
    if(page?.pale.width===880)g.drawImage(page.pale,-.5,-.625,1,1.25)
    g.beginPath();g.rect(-.5,-.625,value,1.25);g.clip()
    if(page?.full.width===880)g.drawImage(page.full,-.5,-.625,1,1.25)
    g.restore()
    const travel=Math.max(0,(value-.88)/.12)
    g.translate(value-.5+.265*travel*travel-raise*1.265,-.036*travel*(1-raise))
    g.rotate(.01*(1-travel))
    const fall=g.createLinearGradient(-.26,0,.06,0)
    fall.addColorStop(0,'rgba(0,0,0,0)');fall.addColorStop(.31,'rgba(0,0,0,.28)')
    fall.addColorStop(.72,'rgba(0,0,0,.48)');fall.addColorStop(1,'rgba(0,0,0,0)')
    g.fillStyle=fall;g.fillRect(-.26,-.651,.324,1.35)
    g.save()
    g.beginPath();g.moveTo(-.025,-.624)
    for(let i=0;i<=78;i++){
      const u=i/78
      const x=.033+.014*Math.sin(16*u+value*3.1)+.008*Math.cos(39*u-value*6)+.002*Math.cos(97*u)
      g.lineTo(x,-.62+u*1.235)
    }
    g.lineTo(-.03,.613);g.closePath();g.fillStyle=p.accent;g.fill();g.clip()
    const gloss=g.createLinearGradient(-.01,0,.05,0)
    gloss.addColorStop(0,'rgba(0,0,0,.65)');gloss.addColorStop(.37,'rgba(0,0,0,.02)')
    gloss.addColorStop(.46,'rgba(255,255,255,.52)');gloss.addColorStop(.59,'rgba(255,255,255,0)')
    gloss.addColorStop(1,'rgba(0,0,0,.22)');g.fillStyle=gloss;g.fillRect(-.04,-.63,.118,1.26)
    g.restore()
    g.drawImage(tool,-.169,-.679,.192,1.358)
    g.restore()
  }
  api.resize((w,h)=>{
    W=w;H=h
    const d=Math.min(2,globalThis.devicePixelRatio||1,1750/Math.max(1,w,h))
    view.width=Math.max(1,w*d);view.height=Math.max(1,h*d)
    g.setTransform(d,0,0,d,0,0);draw(now,lift)
  })
  function press(){
    const from=now
    if(from<.999){
      api.tween(p.duration*.51,t=>draw(from+(1-from)*t*t*(3-2*t)))
    }else{
      const previous=index
      api.tween(p.duration,t=>{
        if(t<.32){
          draw(1,(t/.32)**2);return
        }
        const next=(previous+1)%count
        if(next!==index){
          index=next;root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
        }
        const u=(t-.32)/.68
        draw(u*u*(3-2*u))
      })
    }
  }
  api.on(view,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();grab={id:e.pointerId,x:e.clientX,from:now};view.setPointerCapture(e.pointerId)
  })
  api.on(view,'pointermove',e=>{
    if(grab?.id===e.pointerId)draw(Math.max(0,Math.min(1,grab.from+(e.clientX-grab.x)/pw)))
  })
  api.on(view,'pointerup',e=>{
    if(grab?.id!==e.pointerId)return
    if(Math.abs(e.clientX-grab.x)<4)press()
    grab=null
  })
  api.on(view,'pointercancel',()=>{grab=null;draw(now)})
  api.on(view,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End',' ','Enter'].includes(e.key))return
    e.preventDefault();api.stop()
    if(e.key==='Home'||e.key==='End')draw(e.key==='Home'?0:1)
    else if(e.key.startsWith('Arrow'))draw(Math.max(0,Math.min(1,now+(['ArrowRight','ArrowUp'].includes(e.key)?.08:-.08))))
    else press()
  })
  function seek(t){draw(.05+.95*t*t*(3-2*t))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
