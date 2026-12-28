export const meta={
  id:'condensation-track',title:'Condensation track',kind:'text',
  tags:['glass','photography','rain','condensation'],
  use:'Trace a name in the condensation on a greenhouse pane.',
  interaction:'Touch the glass to release a run of water there. Enter clears the centre.',
  ratio:1.55,defaults:{text:'Mist',paper:'#d1e4dc',ink:'#052b25',accent:'#fafffd',font:'Newsreader, Georgia, serif',images:['@garden/2'],duration:3500}
}

export function mount(root,p,api){
  api.css('button{display:block;width:100%;height:100%;background:none;cursor:crosshair;touch-action:manipulation;border:0;padding:0}button:focus-visible{outline-offset:-6px}canvas{display:block;width:100%;height:100%}')
  const button=api.el('button',{type:'button','aria-label':p.text+' · Clear the glass'},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},button),c=canvas.getContext('2d')
  const sharp=api.el('canvas'),s=sharp.getContext('2d')
  const fog=api.el('canvas'),f=fog.getContext('2d')
  const layer=api.el('canvas'),l=layer.getContext('2d')
  const image=api.el('img'),font='italic 500 230px '+p.font
  const word=String(p.text).trim().replace(/\s+/gu,' ')
  const unit=t=>Math.max(0,Math.min(1,t))
  let w=0,h=0,S=0,x0=.46,progress=0,beads=[]
  function prepare(){
    if(!w||!h)return
    S=Math.min(w,h)
    s.fillStyle=p.ink
    s.fillRect(0,0,w,h)
    if(image.naturalWidth&&image.complete){
      const cover=Math.max(w/image.naturalWidth,h/image.naturalHeight)*1.13
      const iw=cover*image.naturalWidth,ih=cover*image.naturalHeight
      s.globalAlpha=.66
      s.drawImage(image,(w-iw)*.5,(h-ih)*.5,iw,ih)
      s.globalAlpha=1
    }
    f.clearRect(0,0,w,h)
    f.fillStyle=p.paper;f.fillRect(0,0,w,h)
    f.save()
    f.globalAlpha=.41
    f.filter='blur('+Math.max(3,.035*S)+'px)'
    f.drawImage(sharp,-w*.165,-h*.165,w*1.33,h*1.33)
    f.restore()
    const mist=f.createLinearGradient(0,0,.7*w,h)
    mist.addColorStop(0,p.accent)
    mist.addColorStop(1,p.paper)
    f.globalAlpha=.32
    f.fillStyle=mist;f.fillRect(0,0,w,h)
    f.globalAlpha=1
    f.font=font
    const met=f.measureText(word),up=met.actualBoundingBoxAscent||165,low=met.actualBoundingBoxDescent||0
    const wide=(met.actualBoundingBoxLeft+met.actualBoundingBoxRight)||met.width
    const scale=Math.min(w*.813/Math.max(1,wide),h*.50/Math.max(1,up+low))
    f.save()
    f.translate((w-wide*scale)/2+(met.actualBoundingBoxLeft||0)*scale,(h+(up-low)*scale)/2)
    f.scale(scale,scale)
    f.fillStyle=p.accent
    f.fillText(word,0,1.35)
    f.globalCompositeOperation='destination-out'
    f.fillText(word,0,0)
    f.restore()
    let seed=916726
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    beads=[]
    for(let i=0;i<42;i++){
      const x=rnd()*w,y=rnd()*h
      const r=S*(.003+.015*rnd()**3)
      if(y>.28*h&&y<.72*h&&x>.1*w&&x<.9*w&&r>.009*S)continue
      beads.push({x,y,r})
      if(r>.008*S)beads.push({x:x-.61*r,y:y-2.2*r,r:r*.31})
    }
    render()
  }
  function drop(x,y,r,stretch){
    if(r<=.6)return
    c.save()
    c.translate(x,y)
    c.scale(1,stretch)
    c.beginPath()
    c.ellipse(0,0,r,r*1.09,-.19,0,Math.PI*2)
    c.fillStyle=p.ink
    c.globalAlpha=.24
    c.shadowColor=p.ink
    c.shadowBlur=r*.5
    c.shadowOffsetY=.55*r
    c.fill()
    c.shadowBlur=0
    c.shadowColor='transparent'
    c.clip()
    c.globalAlpha=.63
    c.drawImage(sharp,x-2.6*r,y-2.6*r,5.2*r,5.2*r,-r,-r*1.1,r*2,r*2.2)
    const glint=c.createRadialGradient(.1*r,.53*r,.02*r,0,0,1.09*r)
    glint.addColorStop(0,p.accent);glint.addColorStop(.64,'rgba(255,255,255,0)');glint.addColorStop(1,p.ink)
    c.fillStyle=glint
    c.fillRect(-r,-1.1*r,r*2,r*2.2)
    c.globalAlpha=.96
    c.strokeStyle=p.accent;c.lineWidth=r*.16;c.lineCap='round'
    c.beginPath();c.arc(0,0,.71*r,3.8,4.56);c.stroke()
    c.restore()
  }
  function render(){
    if(!w||!h)return
    const t=progress
    c.drawImage(sharp,0,0)
    l.clearRect(0,0,w,h)
    l.drawImage(fog,0,0)
    const runs=[]
    l.save()
    l.globalCompositeOperation='destination-out'
    l.lineCap='round';l.lineJoin='round'
    for(let j=0;j<5;j++){
      const v=unit((t-Math.abs(j-2)*.07)/.83)
      const reach=unit(v*1.34)**1.68
      const r=S*(j===2?.045:.022+.008*(j%2))
      const trail=a=>w*x0+(j-2)*.142*S+r*(.27*Math.sin(a*16+j)+.48*Math.sin(a*5+j*3))
      const x=trail(reach),y=h*(reach*1.25-.125)
      if(v<=0||v>=1)continue
      l.beginPath()
      for(let k=0;k<=64;k++){
        const a=k*reach/64;l.lineTo(trail(a),h*(a*1.25-.125))
      }
      l.lineWidth=r*1.53
      l.globalAlpha=.7*(1-unit((v-.56)/.44))
      l.stroke()
      runs.push({x,y,r,reach})
    }
    l.restore()
    c.drawImage(layer,0,0)
    for(const bead of beads){
      let absorbed=0
      for(const q of runs)if(q.y>bead.y&&Math.abs(q.x-bead.x)<q.r)absorbed=Math.max(absorbed,Math.sin(t*Math.PI)**2)
      drop(bead.x,bead.y,bead.r*(1-absorbed),1)
    }
    for(const q of runs)drop(q.x,q.y,q.r*(.68+q.reach*.44),1.08+q.reach*.65)
  }
  function seek(t){progress=t;x0=.46;render()}
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',e=>{
    if(!e.detail){play();return}
    const b=button.getBoundingClientRect()
    x0=unit((e.clientX-b.left)/b.width)
    api.tween(p.duration,t=>{progress=t;render()})
  })
  api.resize((x,y)=>{
    if(!x||!y)return
    const k=Math.min(2,1340/Math.max(x,y))
    canvas.width=sharp.width=fog.width=layer.width=w=Math.max(1,Math.round(k*x))
    canvas.height=sharp.height=fog.height=layer.height=h=Math.max(1,Math.round(k*y))
    prepare()
  })
  if(p.images?.[0]){api.on(image,'load',prepare);image.src=p.images[0]}
  root.ownerDocument.fonts.load(font,word).then(()=>{if(!api.signal.aborted)prepare()}).catch(()=>{})
  return {seek,play}
}
