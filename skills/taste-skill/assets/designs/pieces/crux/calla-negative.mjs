export const meta={
  id:'calla-negative',title:'Calla negative',kind:'component',ratio:1.41,
  tags:['scroll','botanical','photogram','macro','collage','radial','flower','mask'],
  use:'Cut one calla from a negative and multiply it into a radial study with a second flower at its centre.',
  interaction:'Trace a clockwise arc around the bloom to open it. Tap to change the exposure, or use arrow keys to scrub and Enter to replay.',
  defaults:{paper:'#160505',ink:'#eee1d4',accent:'#bd291c',images:['@garden/1','@garden/0','@garden/3'],duration:5900}
}

export function mount(root,p,api){
  api.css(`
    .negative{display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y pinch-zoom;user-select:none}
    .negative:active{cursor:grabbing}
    .negative:focus-visible{outline:2px solid var(--ink);outline-offset:-3px}
  `)
  const sheet=api.el('canvas',{class:'negative',tabindex:0,role:'slider','aria-label':'Unfurl a calla photogram','aria-valuemin':0,'aria-valuemax':100},root)
  const c=sheet.getContext('2d')
  const sources=p.images.map(src=>{
    const img=api.el('img',{src,alt:''})
    api.on(img,'load',()=>render())
    return img
  })
  const petal=new Path2D('M50 46 C56 58 61 66 78 67 Q89 67 92 71 Q104 83 126 71 Q134 68 139 80 C155 111 168 115 189 121 Q198 126 197 135 C201 158 215 167 224 182 C241 211 220 236 195 245 Q173 252 144 274 L130 286 Q118 274 105 273 C86 273 78 260 75 250 Q69 243 60 246 Q44 244 41 222 Q41 216 50 211 Q27 209 13 191 Q9 153 18 133 L14 111 Q38 83 39 69 Q42 61 52 58 Z')
  const PI=Math.PI,TAU=PI*2
  const clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,u)=>a+(b-a)*u
  const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
  let w=1,h=1,time=0,grab
  function stamp(source,angle,x,y,size,slender,opacity,mode,flip=false){
    if(opacity<.001||size<1)return
    c.save()
    c.globalCompositeOperation=mode
    c.globalAlpha=opacity
    c.translate(x,y)
    c.rotate(angle)
    c.scale((flip?-1:1)*slender*size/236,size/236)
    c.translate(-133,-280)
    c.clip(petal)
    const photo=sources[source%sources.length]
    if(photo?.naturalWidth){
      const scale=Math.max(255/photo.naturalWidth,340/photo.naturalHeight)
      const sw=scale*photo.naturalWidth,sh=scale*photo.naturalHeight
      c.drawImage(photo,(255-sw)/2,(340-sh)/2,sw,sh)
    }else{
      c.fillStyle=source===0?p.ink:p.accent
      c.fillRect(0,0,255,340)
    }
    c.restore()
  }
  function render(){
    const t=time,u=Math.min(w,h)
    const curl=ease(0,.52,t),burst=ease(.17,.79,t),red=ease(.52,.98,t)
    const circle=ease(.08,.38,t)-ease(.48,.82,t)
    const spin=.56*curl+.87*burst+.64*red
    const px=w*(.46+.04*curl),py=h*(.88-.335*curl-.045*burst)
    c.globalCompositeOperation='source-over';c.globalAlpha=1
    c.fillStyle=p.paper;c.fillRect(0,0,w,h)
    c.fillStyle=p.accent;c.beginPath()
    c.arc(px+(.25*w)*(1-curl),py-.34*u*(1-curl),u*(.218+.156*circle-.116*red),0,TAU);c.fill()
    // Stagger the back row so the edge of each calyx clears its neighbour.
    for(let i=12;i>=0;i--){
      const d=(i-6)/6
      const open=ease(.025+Math.abs(d)*.16,.5+.18*Math.abs(d),t)
      const angle=spin+d*mix(.56,PI*12/13,open)
      const length=u*(.68-.245*open+.025*Math.cos(i*1.9+spin)+.049*red)
      const gap=u*.07*open
      stamp(0,angle,px+gap*Math.sin(angle),py-gap*Math.cos(angle),length,.54+.15*open,open*.78,'screen',i%2===0)
    }
    for(let i=-1;i<=1;i++){
      const a=i*(.88+1.20*burst)+spin-.12*(1-burst)
      const base=1-.12*Math.abs(i)
      const size=mix(.827*base,.427-.12*red,burst)*u
      stamp(0,a,px,py,size,1-.23*burst,1-.35*burst,i===-1?'source-over':'screen',i===1)
    }
    for(let i=0;i<8;i++){
      const a=i*TAU/8-spin*.8
      const leaf=ease(.43+.12*(i%3),.87+.014*i,t)
      const r=leaf*u*.033
      stamp(1,a,px+r*Math.sin(a),py-r*Math.cos(a),u*(.12+.205*leaf),.63,leaf*.94,'source-over',i%2===1)
    }
    for(let i=0;i<5;i++){
      const a=i*TAU/5+spin
      stamp(2,a,px,py,u*(.08+.108*red),.87,red,i===0?'source-over':'screen',i%2===0)
    }
  }
  function seek(t){time=t;sheet.setAttribute('aria-valuenow',Math.round(100*t));render()}
  api.resize((width,height)=>{
    const scale=Math.min(2,1550/Math.max(1,width,height))
    w=sheet.width=Math.max(1,Math.round(width*scale))
    h=sheet.height=Math.max(1,Math.round(height*scale))
    seek(time)
  })
  function play(){api.tween(p.duration,seek)}
  function angle(e,box){return Math.atan2(e.clientY-box.top-box.height/2,e.clientX-box.left-box.width/2)}
  api.on(sheet,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    const box=sheet.getBoundingClientRect()
    api.stop();sheet.setPointerCapture(e.pointerId)
    grab={id:e.pointerId,box,a:angle(e,box),travel:0,x:e.clientX,y:e.clientY,t:time}
  })
  api.on(sheet,'pointermove',e=>{
    if(e.pointerId!==grab?.id)return
    const a=angle(e,grab.box),da=a-grab.a
    grab.a=a
    const radius=Math.hypot(e.clientX-grab.box.left-grab.box.width/2,e.clientY-grab.box.top-grab.box.height/2)
    if(radius<.09*Math.min(grab.box.width,grab.box.height))return
    const change=Math.atan2(Math.sin(da),Math.cos(da))
    if(Math.abs(change)>1.2)return
    grab.travel+=change
    if(Math.hypot(e.clientX-grab.x,e.clientY-grab.y)>3)seek(clamp(grab.t+grab.travel/PI))
  })
  api.on(sheet,'pointerup',e=>{
    if(e.pointerId!==grab?.id)return
    if(Math.hypot(e.clientX-grab.x,e.clientY-grab.y)<4){
      const from=time,to=time<.43?.47:time<.99?1:0
      api.tween(1800,u=>seek(mix(from,to,ease(0,1,u))))
    }
    grab=null
  })
  api.on(sheet,'lostpointercapture',()=>grab=null)
  api.on(sheet,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();play();return}
    const step={ArrowLeft:-.05,ArrowRight:.05,ArrowUp:.05,ArrowDown:-.05,Home:-1,End:1}[e.key]
    if(step==null)return
    e.preventDefault();api.stop();seek(clamp(time+step))
  })
  return {seek,play}
}
