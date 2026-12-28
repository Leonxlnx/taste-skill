export const meta={
  id:'firn-casing',title:'Firn casing',kind:'component',ratio:1.55,
  tags:['scroll','book','binding','photobook','alpine','spine','perspective','publishing'],
  use:'Travel from the gutter of a mountain photograph over the signatures and around to the cloth spine.',
  interaction:'Pull to the right to close the book, or left to return to the spread. Tap to move between views. Arrows scrub the binding and Enter replays.',
  defaults:{paper:'#45494a',ink:'#182029',accent:'#f5f2e7',font:'Archivo, Arial, sans-serif',text:'FIRN',
    images:['@alpine/0','@alpine/3','@alpine/2','@alpine/6','@alpine/5','@alpine/9'],duration:6000}
}

export function mount(root,p,api){
  api.css(`
    .book{display:block;width:100%;height:100%;cursor:ew-resize;user-select:none;touch-action:pan-y pinch-zoom}
    .book:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
  `)
  const canvas=api.el('canvas',{class:'book',tabindex:0,role:'slider','aria-label':'Close the '+p.text+' photographic book','aria-valuemin':0,'aria-valuemax':100},root)
  const c=canvas.getContext('2d')
  const sources=p.images.map(src=>{
    const im=api.el('img',{src,alt:''})
    api.on(im,'load',()=>render())
    return im
  })
  const {sin,cos,PI}=Math
  const clamp=x=>Math.min(1,Math.max(0,x))
  const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
  const mix=(a,b,t)=>a+(b-a)*t
  const photo=(id,x,y,w,h)=>{
    const im=sources[id%sources.length]
    if(!im?.naturalWidth)return
    const ratio=Math.max(w/im.naturalWidth,h/im.naturalHeight)
    const dw=im.naturalWidth*ratio,dh=im.naturalHeight*ratio
    c.drawImage(im,x+(w-dw)*.5,y+(h-dh)*.5,dw,dh)
  }
  let W=1,H=1,time=0,grab
  function render(){
    const t=time
    const back=ease(.01,.37,t),close=ease(.33,.86,t),turn=ease(.65,.99,t)
    const yaw=.03+.24*back-.12*close+.54*turn
    const pitch=.079+.32*back+.24*turn
    const spin=-.051+.048*back-.18*turn
    const size=Math.max(1,mix(Math.max(W*.515,H*.79),Math.min(W*.46,H*.6),back))
    const S=mix(size,Math.min(W*.804,H*.72),close)
    const q=1.316,th=.105
    const cx=W*.5-.401*S*close
    const cy=H*.5-.004*S-.083*S*close
    const project=(x,y,z)=>[x*cos(yaw)+z*sin(yaw),y*cos(pitch)+(x*sin(yaw)-z*cos(yaw))*sin(pitch)]
    const edge=(x,z)=>project(x,-q/2,z)
    const A=edge(0,0),B=edge(1,0),C=edge(1,th),D=edge(0,th)
    c.setTransform(1,0,0,1,0,0)
    c.clearRect(0,0,W,H)
    c.translate(cx,cy);c.rotate(spin);c.scale(S,S)
    // Each face has parallel fore-edges. A unit square in book coordinates
    // maps to that page including the shortening as it passes the camera.
    function face(a,b,paint){
      if(Math.abs(b[0]-a[0])*S<.35)return
      c.save()
      c.transform(b[0]-a[0],b[1]-a[1],0,q*cos(pitch),a[0],a[1])
      c.beginPath();c.rect(0,0,1,1);c.clip();paint();c.restore()
    }
    const label=(x,y,height,width)=>{
      c.save();c.translate(x,y);c.font='700 100px '+p.font
      const length=Math.max(1,c.measureText(p.text).width)
      const scale=Math.min(height/73,width/length)
      c.scale(scale,scale);c.fillStyle=p.accent;c.fillText(p.text,0,0);c.restore()
    }
    const shadow=(x,z,alpha)=>{
      c.save();c.globalAlpha=alpha
      c.shadowColor='#030608';c.shadowBlur=.055*S
      c.shadowOffsetX=.025*S;c.shadowOffsetY=.055*S
      const start=edge(0,z),end=edge(x,z)
      c.fillStyle=p.ink
      c.beginPath();c.moveTo(...start);c.lineTo(...end)
      c.lineTo(end[0],end[1]+q*cos(pitch));c.lineTo(start[0],start[1]+q*cos(pitch));c.fill()
      c.restore()
    }
    shadow(1,0,.68)
    shadow(-1,0,.6*(1-ease(.34,.55,t)))
    face(A,D,()=>{
      c.fillStyle=p.ink;c.fillRect(0,0,1,1)
      const gloss=c.createLinearGradient(0,0,1,0)
      gloss.addColorStop(0,'#0006');gloss.addColorStop(.64,'#fff2');gloss.addColorStop(1,'#0002')
      c.fillStyle=gloss;c.fillRect(0,0,1,1)
      if(turn>.01){
        c.save();c.translate(.33,.044);c.rotate(PI/2);c.scale(.075,1)
        label(0,0,.42,10);c.restore()
      }
    })
    // Paper ends flare in the light between two dark binding boards.
    const bottom=v=>[v[0],v[1]+q*cos(pitch)]
    const aa=bottom(A),bb=bottom(B),dd=bottom(D)
    c.save()
    c.transform(bb[0]-aa[0],bb[1]-aa[1],dd[0]-aa[0],dd[1]-aa[1],aa[0],aa[1])
    c.fillStyle=p.ink;c.fillRect(0,0,1,1)
    c.fillStyle='#ded9ca';c.fillRect(.024,.08,.966,.84)
    c.fillStyle='#18140e44'
    for(let i=1;i<13;i++)c.fillRect(.024,.08+i*.063,.966,.013)
    c.restore()
    const seam=(reverse,dark)=>{
      const gradient=c.createLinearGradient(reverse?1:0,0,reverse?.76:.24,0)
      gradient.addColorStop(0,'rgba(9,8,7,'+dark+')');gradient.addColorStop(.3,'#15111a33')
      gradient.addColorStop(.68,'#fff1');gradient.addColorStop(1,'#ffffff00')
      c.fillStyle=gradient;c.fillRect(0,0,1,1)
    }
    face(D,C,()=>{
      c.fillStyle=p.ink;c.fillRect(0,0,1,1);photo(0,-1,0,2,1);seam(false,.85)
      c.fillStyle='rgba(0,0,0,'+(.45*sin(PI*close))+')';c.fillRect(0,0,1,1)
    })
    const pages=[]
    for(let i=0;i<6;i++){
      const progress=ease(.303+i*.037,.654+i*.039,t)
      const a=.104*(1-back)+PI*progress
      const pos=edge(-cos(a),th+sin(a))
      pages.push({i,pos,a})
    }
    const draw=({i,pos,a})=>{
      const outer=pos[0]>D[0],cover=i===5
      const id=1+(i%Math.max(1,sources.length-1))
      face(outer?D:pos,outer?pos:D,()=>{
        c.fillStyle=p.ink;c.fillRect(0,0,1,1)
        if(outer&&cover){
          photo(1,.052,0,.948,1)
          c.fillStyle=p.ink;c.fillRect(0,0,.054,1)
          c.fillStyle='#0a13202a';c.fillRect(.053,0,.009,1)
          label(.095,.17,.126,.84)
        }else if(!outer&&i===0)photo(0,0,0,2,1)
        else{
          c.fillStyle='#ede9db';c.fillRect(0,0,1,1)
          c.save();c.beginPath();c.rect(.036,.035,.928,.92);c.clip();photo(id,.036,.035,.928,.92);c.restore()
        }
        seam(!outer,cover&&outer?.23:.87)
        c.fillStyle='rgba(5,9,10,'+(.44*sin(a))+')';c.fillRect(0,0,1,1)
      })
    }
    if(t<=.303)draw(pages[0])
    else if(t>=.85)draw(pages[5])
    else{
      for(let i=5;i>=0;i--)if(pages[i].pos[0]<=D[0])draw(pages[i])
      for(const page of pages)if(page.pos[0]>D[0])draw(page)
    }
  }
  function seek(t){time=t;canvas.setAttribute('aria-valuenow',Math.round(100*t));render()}
  api.resize((w,h)=>{
    const r=Math.min(2,1700/Math.max(1,w,h))
    W=canvas.width=Math.max(1,Math.round(w*r));H=canvas.height=Math.max(1,Math.round(h*r));seek(time)
  })
  root.ownerDocument.fonts?.load('700 100px '+p.font,p.text).then(()=>{if(!api.signal.aborted)render()}).catch(()=>{})
  function play(){api.tween(p.duration,seek)}
  api.on(canvas,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();canvas.setPointerCapture(e.pointerId)
    grab={id:e.pointerId,x:e.clientX,t:time,moved:false}
  })
  api.on(canvas,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    const delta=e.clientX-grab.x
    if(Math.abs(delta)>3)grab.moved=true
    if(grab.moved)seek(clamp(grab.t+delta/(canvas.clientWidth*.71)))
  })
  api.on(canvas,'pointerup',e=>{
    if(grab?.id!==e.pointerId)return
    if(!grab.moved){
      const start=time,end=start<.3?.32:start<.99?1:0
      api.tween(2100,u=>seek(mix(start,end,ease(0,1,u))))
    }
    grab=null
  })
  api.on(canvas,'lostpointercapture',()=>grab=null)
  api.on(canvas,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();play();return}
    const step={ArrowLeft:-.035,ArrowRight:.035,ArrowDown:-.035,ArrowUp:.035,Home:-1,End:1}[e.key]
    if(step==null)return
    e.preventDefault();api.stop();seek(clamp(time+step))
  })
  return {seek,play}
}
