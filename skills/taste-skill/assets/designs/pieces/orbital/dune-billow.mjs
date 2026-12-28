export const meta = {
  id:'dune-billow',title:'Dune billow',kind:'component',ratio:1.55,
  tags:['cloth','Mars','texture','touch','typographic print'],
  use:'Print a word and the wind-shaped dunes of Mars on a hanging textile. The grain of the land runs into the folds of the cloth.',
  interaction:'Pull a crest across the weave or tap to lift a point. Use the horizontal arrows to move the crest and vertical arrows to adjust its height.',
  defaults:{paper:'#9a382b',ink:'#302221',accent:'#fff2d6',font:'Barlow Condensed, Impact, sans-serif',
    images:['@cosmos/3'],text:'MARS',duration:3100}
}

export function mount(root,p,api){
  api.css(`
    .weave{display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab}
    .weave:active{cursor:grabbing}
    .weave:focus-visible{outline:2px solid var(--accent);outline-offset:-5px}
  `)
  const canvas=api.el('canvas',{class:'weave',role:'slider',tabindex:'0','aria-label':p.text+' textile, position of fold','aria-valuemin':'0','aria-valuemax':'100'},root)
  const loom=api.el('canvas')
  const dye=loom.getContext('2d'),g=canvas.getContext('2d')
  const source=api.el('img',{src:p.images[0],alt:'',hidden:true,draggable:false},root)
  let W=1,H=1,w=1,h=1,s=1,ready=false,x=.28,pull=.82,drag
  const clamp=v=>Math.min(1,Math.max(0,v))
  // Print once at the display resolution. Never sample pixels from the supplied image.
  function print(){
    if(!source.naturalWidth||w<2||h<2)return
    loom.width=Math.round(w*s);loom.height=Math.round(h*s)
    dye.setTransform(s,0,0,s,0,0)
    const k=Math.max(w/source.naturalWidth,h/source.naturalHeight)
    const a=source.naturalWidth*k,b=source.naturalHeight*k
    dye.drawImage(source,(w-a)*.53,(h-b)*.5,a,b)
    dye.fillStyle=p.accent
    const size=Math.min(.35*h,.84*w/(Math.max(1,p.text.length)*.56))
    dye.font='700 '+size+'px '+p.font
    dye.textBaseline='alphabetic'
    dye.fillText(p.text,.046*w,.908*h,w*.83)
    const edge=Math.max(.65,w/620)
    dye.fillStyle=p.ink
    dye.fillRect(0,h-edge*6,w,edge*5)
    dye.fillStyle=p.accent
    dye.fillRect(0,h-edge*4,w,edge)
    dye.fillRect(0,0,w,edge*1.1)
    for(let i=0;i<2;i++){
      const left=i?w-edge*2:edge
      dye.fillRect(left,0,edge,h)
      dye.fillRect(left+(i?-1:1)*edge*2,0,edge*.46,h)
    }
    ready=true
    billow(x,pull)
  }
  function billow(pos,force){
    x=clamp(pos);pull=clamp(force)
    canvas.setAttribute('aria-valuenow',Math.round(x*100))
    canvas.setAttribute('aria-valuetext',Math.round(x*100)+'% across, '+Math.round(pull*100)+'% lift')
    if(!ready)return
    const n=Math.min(410,Math.max(90,Math.round(w*.46)))
    g.setTransform(s,0,0,s,0,0)
    g.clearRect(0,0,W,H)
    g.translate(W*.5,H*.482)
    g.rotate(-.07)
    g.translate(-w/2,-h/2)
    const shape=[]
    for(let i=0;i<=n;i++){
      const u=i/n,phase=(u-x)*14
      const local=Math.exp(-((u-x)**2)/.062)
      const wave=(.37+.63*local)*Math.cos(phase)*pull
      const bend=.029*Math.sin(10*u+3*x)+.024*Math.sin(19*u-5*x)
      const v=wave*.104+bend
      const top=(-v+.05*Math.sin(4*u-1.6))*h
      const foot=(1-v*1.35+.023*Math.sin(7*u+2*x))*h
      shape.push({u,top,foot})
    }
    // A single cast shadow retains the precise upper and lower edge of the moving fabric.
    g.save()
    g.shadowColor='rgba(40,12,11,.67)'
    g.shadowOffsetX=W*s*.015;g.shadowOffsetY=H*s*.052;g.shadowBlur=H*s*.058
    g.fillStyle=p.ink;g.beginPath()
    for(const a of shape)g.lineTo(a.u*w,a.top+1)
    for(let i=n;i>=0;i--)g.lineTo(shape[i].u*w,shape[i].foot-1)
    g.closePath();g.fill();g.restore()
    const step=w/n
    for(let i=0;i<n;i++){
      const a=shape[i],b=shape[i+1],left=a.u*w
      const rise=(b.top-a.top)/step
      const depth=a.foot-a.top
      // Shear each warp thread along the tangent, expanding by a subpixel to avoid seams.
      g.save();g.transform(1,rise,0,1,left,a.top)
      g.drawImage(loom,a.u*loom.width,0,loom.width/n,loom.height,0,0,step+.72/s,depth)
      g.globalAlpha=Math.min(.48,.61*Math.abs(rise)+.025)
      g.fillStyle=rise>0?p.ink:'#fff8e9'
      g.fillRect(0,0,step+.1/s,depth)
      g.restore()
      if(i%2===0){
        g.strokeStyle=i%6?p.accent:p.ink;g.lineWidth=.64/s
        g.beginPath();g.moveTo(left,a.foot-.8);g.lineTo(left+rise*h*.017,a.foot+h*(.013+.007*Math.sin(i*31.7)));g.stroke()
      }
    }
  }
  api.on(source,'load',print)
  api.resize((width,height)=>{
    W=Math.max(1,width);H=Math.max(1,height)
    s=Math.min(1.7,1700/W,1350/H)
    canvas.width=Math.round(W*s);canvas.height=Math.round(H*s)
    w=Math.min(W*.849,H*1.48);h=Math.min(H*.656,W*.92)
    print()
  })
  const fonts=root.ownerDocument.fonts
  fonts?.load('700 60px '+p.font,'MARS').then(()=>{if(!api.signal.aborted)print()}).catch(()=>{})
  function update(e){
    const b=canvas.getBoundingClientRect()
    const u=((e.clientX-b.left)/b.width-.5)*W/w+.5
    const force=clamp(drag.force+(drag.y-e.clientY)/(.38*b.height))
    billow(u,force)
  }
  api.on(canvas,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();canvas.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,y:e.clientY,force:Math.max(pull,.72)}
    update(e)
  })
  api.on(canvas,'pointermove',e=>{if(drag?.id===e.pointerId)update(e)})
  api.on(canvas,'lostpointercapture',()=>{drag=null})
  api.on(canvas,'keydown',e=>{
    const v={ArrowRight:[x+.05,pull],ArrowLeft:[x-.05,pull],ArrowUp:[x,pull+.1],ArrowDown:[x,pull-.1],Home:[0,pull],End:[1,pull]}[e.key]
    if(!v)return
    e.preventDefault();api.stop();billow(...v)
  })
  function seek(t){billow(.28+.57*(.5-.5*Math.cos(t*Math.PI)),.82+.17*Math.sin(2*Math.PI*t))}
  return {seek,play:()=>api.tween(p.duration,seek)}
}
