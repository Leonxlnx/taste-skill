export const meta={
  id:'bathing-prints',title:'Bathing prints',kind:'component',ratio:1.55,
  tags:['water','photography','ceramic','depth','contact prints'],
  use:'Float photographs at different depths above the cobalt lane of a tiled bath.',
  interaction:'Pull a floating print toward either bank to let the next one rise. Tap a submerged print or use the arrow keys to bring it up.',
  defaults:{paper:'#298e9c',ink:'#073950',accent:'#fff9e8',images:['@wild/0','@wild/2','@wild/6','@wild/7','@wild/3'],duration:1760}
}
export function mount(root,p,api){
  api.css('canvas{display:block;width:100%;height:100%;cursor:grab;outline-offset:-5px;touch-action:pan-y}canvas:active{cursor:grabbing}canvas:focus-visible{outline-color:var(--accent)}')
  const bath=api.el('canvas',{role:'group',tabindex:'0','aria-label':'Floating photographs. '+meta.interaction},root)
  const c=bath.getContext('2d'),floor=api.el('canvas'),g=floor.getContext('2d')
  const light=api.el('canvas'),r=light.getContext('2d')
  const n=Math.max(1,p.images.length),roll=i=>(i%n+n)%n,photos=p.images.map(()=>api.el('img',{crossorigin:'anonymous',alt:''}))
  let W=1,H=1,S=1,d=1,tide=0,dx=0,dy=0,wake=0,selected=0,start=null
  const pi=Math.PI,smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
  function prepare(){
    floor.width=bath.width;floor.height=bath.height;g.scale(d,d)
    g.fillStyle=p.paper;g.fillRect(0,0,W,H)
    g.save();g.translate(W*.3,H*.33);g.rotate(-.295)
    const s=Math.max(W,H)/14
    g.fillStyle='#d5fff11d';g.fillRect(-18*s,-18*s,36*s,36*s)
    for(let i=-20;i<20;i++)for(let j=-20;j<20;j++){
      const x=i*s,y=j*s
      g.fillStyle=(i===-2||i===-3||i===8||i===9)?p.ink:p.paper
      g.globalAlpha=.83+.11*Math.cos(i*13.349+j*7.425)
      g.fillRect(x+.025*s,y+.025*s,.95*s,.95*s)
      g.globalAlpha=.17
      g.fillStyle='#cffdf7';g.fillRect(x+.025*s,y+.039*s,.94*s,.015*s)
      g.fillStyle='#023c55';g.fillRect(x+.024*s,y+.95*s,.96*s,.025*s)
    }
    g.restore()
    const shade=g.createLinearGradient(0,0,W,H)
    shade.addColorStop(0,'#003143a9');shade.addColorStop(.31,'#035b6f03');shade.addColorStop(.74,'#b7fff646');shade.addColorStop(1,'#0e404c77')
    g.fillStyle=shade;g.fillRect(0,0,W,H)
    // Focus sunlight by projecting a slightly undulating square grid onto the pool floor.
    const size=Math.round(Math.max(100,Math.min(800,Math.max(W,H)*.65)))
    light.width=Math.max(1,Math.round(size*W/Math.max(W,H)))
    light.height=Math.max(1,Math.round(size*H/Math.max(W,H)))
    const k=size/6
    r.lineWidth=.85;r.strokeStyle='#e3fff328';r.globalCompositeOperation='lighter'
    for(let y=-k;y<light.height+k;y+=1.65){
      r.beginPath()
      for(let x=-k;x<light.width+k;x+=4){
        const u=x/k,v=y/k
        const a=u+.14*Math.sin(6*u-3*v)+.095*Math.sin(5.18*v+4*u)+.038*Math.cos(9*v+2*u)
        const b=v+.132*Math.cos(6.72*v+1.41*u)+.084*Math.sin(5.9*u-5*v)+.066*Math.cos(7*v-2*u)
        r.lineTo(a*k,b*k)
      }
      r.stroke()
    }
  }
  function sun(alpha,offset){
    c.save();c.globalAlpha=alpha
    c.globalCompositeOperation='screen'
    const t=tide*2*pi+offset
    c.drawImage(light,-W*(.11+.045*Math.sin(t)),-H*(.12+.053*Math.cos(t)),W*1.25,H*1.25)
    c.restore()
  }
  function slab(i){
    const rel=i-tide,f=Math.abs(rel),depth=smooth(f*.88),level=1-depth
    const ix=roll(i),img=photos[ix]?.naturalWidth?photos[ix]:photos.find(f=>f.naturalWidth)
    const angle=-.138+.065*Math.sin(i*2.7)+.28*rel+dy*.00045
    const ratio=img?Math.max(.7,Math.min(1.52,img.naturalWidth/img.naturalHeight)):1.5
    const limitW=W*(W<H?.793:.715)
    const pw=Math.min(limitW,H*.695*ratio)*(1-.19*depth),ph=pw/ratio,edge=Math.min(pw,ph)*.035
    const x=W*(.48+.575*rel)+dx*level
    const y=H*(.492+.34*rel+.056*Math.sin(2.6*rel))+dy*level
    c.save();c.globalAlpha=Math.max(0,1-.34*depth)
    c.translate(x,y);c.rotate(angle)
    c.shadowColor='#00212ab8';c.shadowBlur=d*S*(.031+.075*level)
    c.shadowOffsetX=-d*S*(.02+.037*level);c.shadowOffsetY=d*S*(.019+.061*level)
    c.fillStyle=p.accent;c.fillRect(-pw/2,-ph/2,pw,ph)
    c.shadowColor='transparent'
    const fw=pw-edge*2,fh=ph-edge*2
    if(img){
      const sw=Math.min(img.naturalWidth,img.naturalHeight*fw/fh),sh=sw*fh/fw
      c.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,-fw/2,-fh/2,fw,fh)
    }else{
      c.fillStyle=p.ink;c.fillRect(-fw/2,-fh/2,fw,fh)
      c.beginPath();c.arc(0,0,Math.min(fw,fh)*.32,0,2*pi);c.fillStyle=p.paper;c.fill()
    }
    c.beginPath();c.rect(-pw/2,-ph/2,pw,ph);c.clip()
    c.globalAlpha=.46*depth;c.fillStyle=p.paper;c.fill()
    const surface=c.createLinearGradient(-pw/2,ph/2,pw/2,-ph/2)
    surface.addColorStop(0,'#053f583e');surface.addColorStop(.61,'#c7ffff00');surface.addColorStop(1,'#d7faff4b')
    c.globalAlpha=.87;c.fillStyle=surface;c.fill()
    c.restore()
    if(f<.78){
      c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=.58*(1-f/.78)
      c.strokeStyle='#dbfff8';c.lineWidth=Math.max(.65,S*.0027)
      c.beginPath();c.moveTo(-pw*.445,-ph/2);c.lineTo(pw*.429,-ph/2)
      c.quadraticCurveTo(pw*.52,-ph*.525,pw*.5,-ph*.36)
      c.lineTo(pw*.5,ph*.25);c.stroke()
      c.restore()
    }
  }
  function paint(){
    c.setTransform(1,0,0,1,0,0);c.drawImage(floor,0,0);c.scale(d,d)
    sun(.7,0)
    const middle=Math.round(tide)
    const plates=[middle-1,middle,middle+1].sort((a,b)=>Math.abs(b-tide)-Math.abs(a-tide))
    plates.forEach(slab)
    sun(.19,.28)
    // The pair of elliptical wakes follows the corners of the rising print.
    const moving=Math.sin(tide*pi)**2
    for(const dir of [-1,1]){
      const x=W*(.5+.275*dir)+dx*.83,y=H*(.48-.2*dir)+dy*.83
      c.save();c.translate(x,y);c.rotate(-.34)
      for(let j=0;j<4;j++){
        const a=.016+j*.033+.1*moving+.082*wake
        c.beginPath();c.ellipse(0,0,a*S*1.8,a*S,0,.64+dir*1.45,3.8+dir*1.45)
        c.lineWidth=S*.0025;c.strokeStyle='#ecfff7'
        c.globalAlpha=(.26+.26*moving+.28*wake)*(1-j*.16);c.stroke()
        c.beginPath();c.ellipse(0,0,a*S*1.8,a*S+.005*S,0,.6+dir*1.45,3.6+dir*1.45)
        c.strokeStyle=p.ink;c.globalAlpha=.16;c.stroke()
      }
      c.restore()
    }
  }
  function place(t){
    tide=t;paint()
    const index=roll(Math.round(t))
    if(index!==selected){
      selected=index
      root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    }
  }
  function flow(to){
    const from=tide,ox=dx,oy=dy,ripple=wake
    api.tween(p.duration*(to===from?.43:.87),t=>{
      const a=smooth(t)
      dx=ox*(1-a);dy=oy*(1-a);wake=ripple*(1-a)+.65*Math.sin(pi*a)
      place(from+(to-from)*a)
    })
  }
  api.on(bath,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();start={x:e.clientX,y:e.clientY,id:e.pointerId,x0:dx,y0:dy}
    bath.setPointerCapture(e.pointerId)
  })
  api.on(bath,'pointermove',e=>{
    if(start?.id!==e.pointerId)return
    dx=start.x0+W*.33*Math.tanh((e.clientX-start.x)/(.43*W))
    dy=start.y0+H*.23*Math.tanh((e.clientY-start.y)/(.31*H))
    wake=Math.min(1,Math.hypot(dx,dy)/(.24*S));paint()
  })
  function end(e){
    if(start?.id!==e.pointerId)return
    let dest=Math.round(tide)
    if(e.type==='pointerup'){
      if(Math.hypot(e.clientX-start.x,e.clientY-start.y)<7){
        dest+=(e.clientX-bath.getBoundingClientRect().left<W*.24?-1:1)
      }else if(Math.abs(dx/W+dy/H*.5)>.123)dest-=Math.sign(dx/W+dy/H*.5)
    }
    start=null;flow(dest)
  }
  api.on(bath,'pointerup',end);api.on(bath,'pointercancel',end)
  api.on(bath,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return
    e.preventDefault();flow(Math.round(tide)+(e.key==='ArrowLeft'?-1:1))
  })
  api.resize((w,h)=>{
    W=Math.max(w,1);H=Math.max(h,1);S=Math.min(W,H);d=Math.min(1.6,1720/Math.max(W,H))
    bath.width=Math.max(1,Math.round(W*d));bath.height=Math.max(1,Math.round(H*d));prepare();paint()
  })
  photos.forEach((f,i)=>{
    api.on(f,'load',paint)
    api.on(f,'error',()=>{if(f.hasAttribute('crossorigin')){f.removeAttribute('crossorigin');f.src=p.images[i]}else paint()})
    f.src=p.images[i]
  })
  function seek(t){dx=dy=0;wake=.63*Math.sin(t*pi);place(smooth(t))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
