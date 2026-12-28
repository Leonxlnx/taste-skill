export const meta={
  id:'summit-negative',title:'Summit negative',kind:'text',
  tags:['mountains','panorama','silhouette','parallax'],
  use:'Open an alpine panorama along the skyline of a travel title.',
  interaction:'Drag sideways to move along the ridge. Tap or use Enter to watch the sun cross it.',
  ratio:1.75,defaults:{text:'ALTA',paper:'#dbe9f0',ink:'#142e4e',accent:'#fa4434',font:'Anton, Impact, sans-serif',duration:4100}
}

export function mount(root,p,api){
  api.css('button{display:block;width:100%;height:100%;cursor:ew-resize;touch-action:pan-y;background:none;border:0;padding:0}button:focus-visible{outline-offset:-6px}canvas{display:block;width:100%;height:100%}')
  const button=api.el('button',{type:'button','aria-label':p.text+' · Cross the mountain pass'},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},button),g=canvas.getContext('2d')
  const film=api.el('canvas'),f=film.getContext('2d')
  const stencil=api.el('canvas'),s=stencil.getContext('2d')
  const word=String(p.text).trim().replace(/\s+/gu,' '),font='400 240px '+p.font
  let w=0,h=0,top=0,H=1,span=1,progress=0,origin=null,lines=[]
  function prepare(){
    if(!w||!h)return
    s.clearRect(0,0,w,h)
    s.font=font
    const met=s.measureText(word),up=met.actualBoundingBoxAscent||170,low=met.actualBoundingBoxDescent||0
    const sc=Math.min(w*.842/Math.max(1,met.width),.604*h/Math.max(1,up+low))
    H=Math.max(1,(up+low)*sc)
    span=met.width*sc
    top=.535*h-H*.5
    s.save()
    s.translate(w*.5,top+sc*up);s.scale(sc,sc)
    s.textAlign='center';s.fillStyle=p.ink;s.fillText(word,0,0)
    s.restore()
    lines=[]
    let seed=298465
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    // Displace a chain of ridgelines recursively. All mountains use stable terrain.
    for(let i=0;i<5;i++){
      const heights=new Float32Array(1025)
      heights[0]=heights[1024]=.63
      for(let a=0;a<=16;a++)heights[a*64]=.13+.146*i+.18*rnd()
      if(!i){heights[7*64]=-.055;heights[9*64]=.09}
      for(let step=64;step>1;step/=2){
        for(let j=step/2;j<1024;j+=step){
          heights[j]=.5*(heights[j-step/2]+heights[j+step/2])+(rnd()-.5)*.177*(step/64)**.74
        }
      }
      lines.push(heights)
    }
    render()
  }
  function mountain(q,i,slide,amplitude){
    const row=lines[i],dx=w/512
    const offset=-.5*w+slide*span*(.048+i*.062)
    const y0=top-amplitude*H*(.07+i*.02)
    q.beginPath()
    q.moveTo(offset,h)
    for(let j=0;j<=1024;j++)q.lineTo(offset+j*dx,y0+H*row[j])
    q.lineTo(offset+w*2,h)
    q.closePath()
    q.fillStyle=p.ink
    q.fill()
    q.save()
    q.clip()
    q.fillStyle=p.paper
    q.globalAlpha=[.61,.39,.255,.117,.02][i]
    q.fillRect(0,0,w,h)
    if(i<3){
      // Narrow leeward snow seams follow the incline of each broken face.
      q.beginPath()
      for(let j=5;j<1020;j+=2){
        const slope=row[j+4]-row[j-4]
        if(slope<.003)continue
        const x=offset+j*dx,y=y0+H*row[j]
        const len=H*Math.min(.35,slope*3.8)*(.74+.26*Math.cos(j))
        q.moveTo(x,y-2)
        q.lineTo(x+.34*len,y+len)
        q.lineTo(x+2*dx,y-1)
      }
      q.globalAlpha=.54-.137*i
      q.fill()
    }
    q.restore()
  }
  function render(){
    if(!lines.length)return
    const t=progress,open=Math.sin(Math.PI*t)**2
    const slide=Math.sin(2*Math.PI*t)*.73
    const x=w*.5+span*(.208-.39*open)
    const y=top+H*(.005-.18*open+.066*slide)
    const r=Math.max(1,Math.min(span*.094,H*.217))
    g.clearRect(0,0,w,h)
    g.fillStyle=p.accent
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
    f.clearRect(0,0,w,h)
    f.fillStyle=p.ink;f.fillRect(0,0,w,h)
    f.fillStyle=p.paper;f.globalAlpha=.43;f.fillRect(0,0,w,h);f.globalAlpha=1
    f.fillStyle=p.accent;f.beginPath();f.arc(x,y,r,0,2*Math.PI);f.fill()
    for(let i=0;i<5;i++)mountain(f,i,slide,open)
    // The hills expand beyond the type, leaving a clear light impression in front.
    if(open>0){
      g.save()
      g.globalAlpha=open*.93
      g.beginPath()
      g.rect(-1,0,w+2,top+H*(.19+.86*open))
      g.clip()
      for(let i=0;i<5;i++)mountain(g,i,slide,open)
      g.restore()
      f.globalAlpha=open*.9
      f.fillStyle=p.paper;f.fillRect(0,0,w,h)
      f.globalAlpha=1
    }
    f.save()
    f.globalCompositeOperation='destination-in'
    f.drawImage(stencil,0,0)
    f.restore()
    g.drawImage(film,0,0)
  }
  function seek(t){progress=t;render()}
  function play(){api.tween(p.duration,seek)}
  api.on(button,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||api.reduced)return
    origin=e.clientX
    button.setPointerCapture(e.pointerId)
    api.stop()
  })
  let drag=false
  api.on(button,'pointermove',e=>{
    if(origin===null||!e.isPrimary)return
    const dist=e.clientX-origin
    if(!drag&&Math.abs(dist)<3)return
    drag=true
    const a=Math.min(.5,Math.abs(dist)/Math.max(1,button.clientWidth))
    seek(dist<0?1-a:a)
  })
  api.on(button,'lostpointercapture',()=>{
    if(origin===null)return
    origin=null
    if(drag){
      const start=progress,finish=start>.5?1:0
      api.tween(p.duration*.32,t=>seek(finish+(start-finish)*(1-t)**2))
    }else play()
    drag=false
  })
  api.on(button,'click',e=>{if(!e.detail||api.reduced)play()})
  api.resize((x,y)=>{
    if(!x||!y)return
    const k=Math.min(2,1520/Math.max(x,y))
    canvas.width=stencil.width=film.width=w=Math.max(1,Math.round(k*x))
    canvas.height=stencil.height=film.height=h=Math.max(1,Math.round(k*y))
    prepare()
  })
  root.ownerDocument.fonts.load(font,word).then(()=>{if(!api.signal.aborted)prepare()}).catch(()=>{})
  return {seek,play}
}
