export const meta={
  id:'crema-eddy',title:'Crema eddy',kind:'text',
  tags:['marbling','fluid','vortex','lettering'],
  use:'Stir two ribbons of colour through the strokes of a food or beauty identity.',
  interaction:'Pull sideways across the lettering to stir. Release to unwind. Enter plays a full turn.',
  ratio:1.88,defaults:{text:'Crema',paper:'#fac5cf',ink:'#8c1336',accent:'#fff2d6',font:'Fraunces, Georgia, serif',duration:3000}
}

export function mount(root,p,api){
  api.css('button{display:block;width:100%;height:100%;cursor:grab;background:none;border:0;padding:0;touch-action:pan-y}button:active{cursor:grabbing}button:focus-visible{outline-offset:-6px}canvas{display:block;width:100%;height:100%}')
  const knob=api.el('button',{type:'button','aria-label':p.text+' · Stir the marbling'},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},knob),g=canvas.getContext('2d')
  const mask=api.el('canvas'),face=mask.getContext('2d')
  const word=String(p.text).trim().replace(/\s+/gu,' '),font='italic 900 225px '+p.font
  let w=0,h=0,L=1,span=1,amount=0,cx=.53,cy=.46,drag=null,moved=false,folds=[]
  function prepare(){
    if(!w||!h)return
    face.clearRect(0,0,w,h)
    face.font=font
    const met=face.measureText(word)
    const wide=(met.actualBoundingBoxLeft+met.actualBoundingBoxRight)||met.width
    const up=met.actualBoundingBoxAscent||165,low=met.actualBoundingBoxDescent||0
    const size=Math.min(w*.863/Math.max(1,wide),h*.532/Math.max(1,up+low))
    span=Math.max(1,wide*size)
    L=Math.max(1,(up+low)*size)
    face.save()
    face.translate((w-span)*.5+(met.actualBoundingBoxLeft||0)*size,(h+(up-low)*size)*.5)
    face.scale(size,size)
    face.fillStyle=p.ink
    face.fillText(word,0,0)
    face.restore()
    folds=[]
    // Each displaced centre line carries a fine stripe of cream and a dark rim.
    const spacing=L/12
    for(let i=-16;i<=16;i++){
      const points=[]
      for(let j=0;j<=340;j++){
        const x=(j/340-.5)*(span+1.6*L),v=x/L
        const y=i*spacing+.086*L*Math.sin(v*4+i*.076)+.053*L*Math.sin(6*v-i*.13)
        points.push([x,y])
      }
      folds.push({points,n:i})
    }
    paint()
  }
  function paint(){
    if(!w||!h)return
    g.clearRect(0,0,w,h)
    g.drawImage(mask,0,0)
    g.save()
    g.globalCompositeOperation='source-atop'
    g.translate(w*.5,h*.5)
    const vortices=[
      [-.286*span,-.125*L,.53*L,3.8+amount*1.6],
      [.16*span,.155*L,.54*L,-3.4-amount*1.2],
      [.37*span,-.22*L,.36*L,3.6+amount],
      [(.5-cx)*-span,(cy-.5)*L,.81*L,amount*6.4],
      [-.064*span,-.13*L,.36*L,1.8-amount*2.7]
    ]
    for(const fold of folds){
      const {points,n}=fold
      g.beginPath()
      for(const point of points){
        let x=point[0],y=point[1]
        // A radial twist preserves area. Compose several to make nested folds.
        for(let i=0;i<vortices.length;i++){
          const v=vortices[i],dx=x-v[0],dy=y-v[1]
          const fall=1-(dx*dx+dy*dy)/(v[2]*v[2])
          if(fall<=0)continue
          const a=v[3]*fall*fall,co=Math.cos(a),si=Math.sin(a)
          x=v[0]+dx*co-dy*si
          y=v[1]+dx*si+dy*co
        }
        g.lineTo(x,y)
      }
      g.lineJoin='round'
      const thickness=L*(.013+.011*(1+Math.sin(n*1.731)))
      g.globalAlpha=.44
      g.strokeStyle=p.paper
      g.lineWidth=thickness*1.38
      g.stroke()
      g.globalAlpha=n%4?.9:.57
      g.strokeStyle=p.accent
      g.lineWidth=Math.max(.65,thickness*(n%3?.38:.86))
      g.stroke()
    }
    g.restore()
  }
  function seek(t){cx=.15+.72*t;cy=.49+.3*Math.sin(t*6.283);amount=Math.sin(Math.PI*t)**2;paint()}
  function play(){api.tween(p.duration,seek)}
  api.on(knob,'pointerdown',e=>{
    if(api.reduced||!e.isPrimary||e.button!==0)return
    api.stop()
    drag=e.clientX
    moved=false
    const b=knob.getBoundingClientRect()
    cx=Math.max(.08,Math.min(.92,(e.clientX-b.left)/b.width))
    cy=Math.max(.13,Math.min(.87,(e.clientY-b.top)/b.height))
    knob.setPointerCapture(e.pointerId)
  })
  api.on(knob,'pointermove',e=>{
    if(drag===null||!e.isPrimary)return
    const d=e.clientX-drag
    if(!moved&&Math.abs(d)<3)return
    moved=true
    amount=Math.max(-1.3,Math.min(1.3,4*d/Math.max(1,knob.clientWidth)))
    paint()
  })
  function release(){
    if(drag===null)return
    drag=null
    if(!moved){play();return}
    const from=amount
    api.tween(.42*p.duration,u=>{amount=from*(1-u)**3;paint()})
  }
  api.on(knob,'pointerup',release)
  api.on(knob,'lostpointercapture',release)
  api.on(knob,'click',e=>{if(!e.detail||api.reduced)play()})
  api.resize((x,y)=>{
    if(!x||!y)return
    const k=Math.min(2,1470/Math.max(x,y))
    canvas.width=mask.width=w=Math.max(1,Math.round(k*x))
    canvas.height=mask.height=h=Math.max(1,Math.round(k*y))
    prepare()
  })
  root.ownerDocument.fonts.load(font,word).then(()=>{if(!api.signal.aborted)prepare()}).catch(()=>{})
  return {seek,play}
}
