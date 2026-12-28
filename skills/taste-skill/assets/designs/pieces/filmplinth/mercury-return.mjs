export const meta={
  id:'mercury-return',title:'Mercury return',kind:'component',ratio:1.55,
  tags:['anamorphosis','cylindrical mirror','wildlife','print'],
  use:'Restore the image on an anamorphic print by sliding a silver cylinder over its centre.',
  interaction:'Pull the mirror sideways. Tap near its base or press Home to align the image again. Tap the paper or press Enter to exchange prints. Use Left and Right for small adjustments.',
  defaults:{paper:'#e5e6db',ink:'#171819',accent:'#e4411b',images:['@wild/2','@wild/1','@wild/0','@wild/8'],duration:2750}
}
export function mount(root,p,api){
  api.css('canvas{position:absolute;inset:0;width:100%;height:100%;outline-offset:-4px;cursor:grab;touch-action:pan-y pinch-zoom}canvas:active{cursor:grabbing}')
  const view=api.el('canvas',{role:'group',tabindex:'0','aria-label':'Cylindrical mirror. '+meta.interaction},root)
  const outgoing=api.el('canvas')
  const c=view.getContext('2d'),base=api.el('canvas'),b=base.getContext('2d')
  const film=api.el('canvas'),f=film.getContext('2d')
  const pictures=p.images.map(()=>api.el('img',{alt:''}))
  const clamp=(n,m=0,M=1)=>Math.min(M,Math.max(m,n))
  const pi=Math.PI
  let W=1,H=1,R=.18,S=.65,Y=.63,L=.51,squash=.42,bias=0,index=0,drag,reach=.24
  function print(){
    const img=pictures[index]
    film.width=Math.max(2,Math.round(3*R));film.height=Math.max(2,Math.round(1.5*L))
    const fw=film.width,fh=film.height
    f.fillStyle=p.ink;f.fillRect(0,0,fw,fh)
    if(img?.naturalWidth){
      const k=Math.max(fw/img.naturalWidth,fh/img.naturalHeight)
      f.drawImage(img,(fw-img.naturalWidth*k)/2,(fh-img.naturalHeight*k)/2,img.naturalWidth*k,img.naturalHeight*k)
    }
    b.fillStyle=p.paper;b.fillRect(0,0,W,H)
    b.save();b.translate(W/2,Y);b.scale(1,squash)
    b.beginPath();b.arc(0,0,S,0,2*pi);b.fillStyle=p.ink;b.fill()
    // The azimuth of the reflected ray is twice the angle of the surface normal.
    const n=Math.max(160,Math.min(440,Math.round(S*.74)))
    for(let i=0;i<n;i++){
      const a=(i/n-.5)*2*pi,step=2*pi/n
      const u=.5+.498*Math.sin((a+step/2)/2)
      const sw=Math.max(1,fw*.25*Math.cos((a+step/2)/2)*step)
      b.save();b.rotate(-a-step/2)
      b.beginPath();b.moveTo(-R*step*.54,R*.98);b.lineTo(-S*step*.54,S)
      b.lineTo(S*step*.54,S);b.lineTo(R*step*.54,R*.98);b.closePath();b.clip()
      b.translate(0,S);b.scale(1,-1)
      b.drawImage(film,clamp(fw*u-sw/2,0,fw-sw),0,sw,fh,-S*step*.56,0,S*step*1.12,S-R*.98)
      b.restore()
    }
    b.fillStyle=p.paper;b.beginPath();b.arc(0,0,R*.985,0,2*pi);b.fill()
    b.strokeStyle=p.accent;b.lineWidth=Math.max(.8,R*.011)
    b.beginPath();b.arc(0,0,R*.954,0,2*pi);b.stroke()
    b.restore()
    const l=b.createLinearGradient(0,H,W,0)
    l.addColorStop(0,'#0001');l.addColorStop(.38,'#fff0');l.addColorStop(1,'#ffffff60')
    b.fillStyle=l;b.fillRect(0,0,W,H)
  }
  function draw(){
    const shift=bias*reach
    c.drawImage(base,0,0)
    c.save();c.translate(W/2+shift,Y)
    c.save();c.scale(1,squash)
    let g=c.createRadialGradient(-R*.5,R*.1,R*.12,-R*.5,R*.1,R*1.8)
    g.addColorStop(0,'#05080abb');g.addColorStop(1,'#10100c00')
    c.fillStyle=g;c.fillRect(-R*2.35,-R*2,R*4,R*4)
    c.restore()
    const h=R*squash
    function profile(){
      c.beginPath();c.ellipse(0,-L,R,h,0,pi,0,true)
      c.lineTo(R,0);c.ellipse(0,0,R,h,0,0,pi);c.closePath()
    }
    c.save();profile();c.clip()
    c.fillStyle=p.ink;c.fillRect(-R,-L-h,R*2,L+2*h)
    const n=Math.min(249,Math.max(72,Math.floor(R*.93)))
    const rows=Math.abs(shift)<.2?1:6
    // Trace short segments of each generator back onto the fixed annular print.
    for(let i=0;i<n;i++){
      const t=2*(i+.5)/n-1,x=2*i*R/n-R,dx=2*R/n
      const a=2*Math.asin(t),bottom=h*Math.sqrt(1-t*t)
      for(let j=0;j<rows;j++){
        const v=(j+.5)/rows,r=S-v*(S-R)
        const rx=shift+r*Math.sin(a),ry=r*Math.cos(a)
        const theta=Math.atan2(rx,ry),radius=Math.hypot(rx,ry)
        const u=.5+.498*Math.sin(theta*.5)
        const y=(S-radius)/(S-R)
        const sw=film.width/n*1.1,sh=film.height/rows
        c.drawImage(film,clamp(u*film.width-sw/2,0,film.width-sw),y*film.height-sh/2,sw,sh,
          x,bottom-L+j*L/rows-.86,dx+1.1,L/rows+1.85)
      }
    }
    g=c.createLinearGradient(-R,0,R,0)
    ;[[0,'#141920'],[.015,'#fff9'],[.04,'#060912aa'],[.105,'#11182211'],[.24,'#ffffff42'],[.28,'#fff1'],[.41,'#fff0'],[.78,'#0e122020'],[.9,'#fffa'],[.94,'#e6f4fd22'],[.98,'#030508b0'],[1,'#fff8']].forEach(([k,col])=>g.addColorStop(k,col))
    c.fillStyle=g;c.fillRect(-R,-L-h,2*R,L+2*h);c.restore()
    c.beginPath();c.ellipse(0,0,R,h,0,0,pi);c.strokeStyle=p.ink;c.lineWidth=R*.014;c.stroke()
    const metal=c.createLinearGradient(-R,-L,R,-L+h*.8)
    ;['#373b3e','#fbfaf8','#8e948d','#363b3e','#dfded3','#fff','#676663'].forEach((col,i)=>metal.addColorStop(i/6,col))
    function ring(scale,paint,off=0){
      c.beginPath();c.ellipse(0,-L+off,R*scale,h*scale,0,0,2*pi);c.fillStyle=paint;c.fill()
    }
    ring(1,metal);ring(.968,'#fff');ring(.957,p.ink)
    g=c.createLinearGradient(0,-L-h,0,-L+h)
    g.addColorStop(0,'#292d31');g.addColorStop(.57,'#56544e');g.addColorStop(1,'#0a0a0c')
    ring(.937,g)
    c.save();c.clip()
    c.translate(-shift*.1,.18*h)
    ring(.875,metal);ring(.846,p.ink);c.restore()
    c.restore()
  }
  function set(x,i=index){
    bias=clamp(x,-1,1)
    if(i!==index){index=i;print()}
    draw()
  }
  function exchange(next){
    const from=bias,last=index
    const to=next?(index+1)%Math.max(1,pictures.length):index
    if(!next&&from===0)return
    if(to!==last){
      outgoing.width=W;outgoing.height=H
      outgoing.getContext('2d').drawImage(view,0,0)
    }
    api.tween((next?.54:.27)*p.duration,t=>{
      const s=t*t*(3-2*t)
      set(from*(1-s)+(next?.82*Math.sin(pi*s):0),to)
      if(to!==last&&t<.57){
        const lift=clamp(t/.57)
        c.save();c.globalAlpha=1-lift*lift*(3-2*lift)
        c.drawImage(outgoing,-W*.28*lift*lift,0,W,H);c.restore()
      }
      if(t===1&&last!==to)root.dispatchEvent(new CustomEvent('select',{detail:{index:to},bubbles:true,composed:true}))
    })
  }
  pictures.forEach((img,i)=>{api.on(img,'load',()=>{if(i===index){print();draw()}});if(p.images[i])img.src=p.images[i]})
  api.resize((w,h)=>{
    const d=Math.min(1.7,1480/Math.max(1,w,h))
    W=view.width=base.width=Math.max(1,Math.round(w*d));H=view.height=base.height=Math.max(1,Math.round(h*d))
    R=Math.min(.276*H,.25*W);S=Math.min(.467*W,1.08*H)
    squash=Math.min(.56,.31*H/S)
    Y=.639*H;L=.476*H;reach=Math.min(W*.5-R*.87,(S-R)*.75)
    print();draw()
  })
  api.on(view,'pointerdown',e=>{
    if(e.button||drag)return
    api.stop();drag={id:e.pointerId,x:e.clientX,from:bias};view.setPointerCapture(e.pointerId)
  })
  api.on(view,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const d=e.clientX-drag.x
    if(Math.abs(d)<4&&!drag.moved)return
    drag.moved=true;set(drag.from+d*W/(reach*view.clientWidth))
  })
  api.on(view,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    if(!drag.moved){
      const b=view.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*W-W*.5,y=(e.clientY-b.top)/b.height*H
      exchange(Math.abs(x-bias*reach)>R||y>Y+R*squash||y<Y-L-R*squash)
    }else if(Math.abs(bias)<.15)exchange(false)
    drag=null
  })
  api.on(view,'lostpointercapture',e=>{if(e.pointerId===drag?.id)drag=null})
  api.on(view,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){api.stop();set(bias+(e.key==='ArrowRight'?.09:-.09))}
    else if(e.key==='Home')exchange(false)
    else if(e.key==='Enter'||e.key===' ')exchange(true)
    else return
    e.preventDefault()
  })
  function seek(t){set(.83*Math.sin(2*pi*t)*Math.sin(pi*t),0)}
  return {seek,play(){api.tween(p.duration,seek)}}
}
