export const meta={
  id:'window-gobo',title:'Window gobo',kind:'component',
  tags:['lighting','product photography','projection','shadow'],
  use:'Cast a window pattern over a product photograph. A softened brightness map bends the edges of the light across the subject.',
  interaction:'Place the crossing with a tap, drag or the arrows. Pull the outer point to turn and soften the light, or use left and right for angle and up and down for softness. Double-click or press Space to compare the original.',
  ratio:1.36,defaults:{paper:'#a7aeb7',ink:'#213d65',accent:'#ffd291',images:['@atelier/1'],relief:.084,duration:2450}
}
export function mount(root,p,api){
  api.css('.source,.lit{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}.lit{cursor:crosshair;touch-action:manipulation}.pin{position:absolute;transform:translate(-50%,-50%);width:clamp(34px,7cqmin,56px);aspect-ratio:1;border:0;background:transparent;touch-action:none;padding:0;cursor:grab;color:white}.pin:active{cursor:grabbing}.pin:before,.pin:after{content:"";position:absolute;top:50%;left:50%;border:1.7px solid currentColor;transform:translate(-50%,-50%);border-radius:100%;box-shadow:0 1px 3px #10212760}.pin:before{width:53%;height:53%}.pin:after{width:3%;height:3%;background:white}.edge:before{width:26%;height:26%;border-radius:0;transform:translate(-50%,-50%) rotate(45deg)}.edge:after{display:none}.pin:focus-visible,.pin:hover{outline:none}.pin:focus-visible:before,.pin:hover:before{border-width:3px}.raw .pin:not(:focus-visible):not(:hover){opacity:.22}')
  const sheet=api.el('div',{role:'group','aria-label':'Shape the projected window light'},root)
  const photo=api.el('img',{class:'source',alt:'',draggable:false},sheet)
  const plate=api.el('canvas',{class:'lit','aria-hidden':true},sheet)
  const c=plate.getContext('2d')
  const base=api.el('canvas')
  const src=base.getContext('2d',{willReadFrequently:true})
  const sample=api.el('canvas')
  const sm=sample.getContext('2d')
  const controls=['Place the window. Space compares the original.','Angle and softness of the beam'].map((name,i)=>api.el('button',{class:i?'pin edge':'pin',type:'button','aria-label':name},sheet))
  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
  const initial=[.434,.415,-.375,.195]
  let W=1,H=1,w=1,h=1,state=initial,drag=null,compare=false
  let output,depth,dark,bright,ready=false
  function swatch(value){
    src.fillStyle=value;src.fillRect(0,0,1,1)
    return src.getImageData(0,0,1,1).data
  }
  function analyse(){
    const rect=root.getBoundingClientRect()
    w=Math.max(1,rect.width);h=Math.max(1,rect.height)
    draw(state)
    if(!photo.naturalWidth||w<2||h<2)return
    const scale=Math.min(1.7,790/Math.max(w,h))
    W=plate.width=base.width=Math.max(1,Math.round(w*scale))
    H=plate.height=base.height=Math.max(1,Math.round(h*scale))
    const shade=swatch(p.ink),warm=swatch(p.accent)
    const k=Math.max(W/photo.naturalWidth,H/photo.naturalHeight)
    const a=photo.naturalWidth*k,b=photo.naturalHeight*k
    src.fillStyle=p.paper;src.fillRect(0,0,W,H)
    src.drawImage(photo,(W-a)/2,(H-b)/2,a,b)
    sample.width=Math.max(1,Math.round(W/14))
    sample.height=Math.max(1,Math.round(H/14))
    sm.drawImage(base,0,0,sample.width,sample.height)
    ready=true
    try{
      const data=src.getImageData(0,0,W,H).data
      // Smooth the luminance proxy to avoid following the engraved detail.
      src.drawImage(sample,0,0,W,H)
      const blur=src.getImageData(0,0,W,H).data
      src.drawImage(photo,(W-a)/2,(H-b)/2,a,b)
      const scaleZ=clamp(Number(p.relief)||0,0,.2)*Math.min(W,H)
      output=c.createImageData(W,H)
      depth=new Float32Array(W*H)
      dark=new Uint8ClampedArray(data.length)
      bright=new Uint8ClampedArray(data.length)
      for(let i=0,k=0;i<data.length;i+=4,k++){
        const lum=clamp((.23*blur[i]+.67*blur[i+1]+.1*blur[i+2]-104)/125,0,1)
        depth[k]=scaleZ*lum*lum*(3-2*lum)
        for(let j=0;j<3;j++){
          dark[i+j]=data[i+j]*(.235+shade[j]/490)+.365*shade[j]
          bright[i+j]=data[i+j]*(.73+.00154*warm[j])+.067*warm[j]
        }
        output.data[i+3]=255
      }
    }catch{output=null}
    draw(state)
  }
  function project(){
    if(!ready)return
    const [x,y,a,r]=state
    const cx=x*W,cy=y*H,s=Math.min(W,H)
    if(compare||!output){
      c.drawImage(base,0,0)
      if(!compare){
        c.save();c.translate(cx,cy);c.rotate(a)
        c.fillStyle=p.ink;c.globalAlpha=.52;c.beginPath();c.rect(-W-H,-W-H,2*(W+H),2*(W+H))
        for(const i of [-1,1])for(const j of [-1,1])c.rect(i*s*.025,j*s*.025,i*s*.585,j*s*.59)
        c.fill('evenodd');c.restore()
      }
      return
    }
    const co=Math.cos(a),si=Math.sin(a)
    const z0=depth[Math.floor(cy)*W+Math.floor(cx)]
    const edge=1/Math.max(1,s*(.011+(r-.115)*.655))
    const out=output.data
    const bar=.024*s,wide=.605*s,tall=.628*s
    for(let j=0,k=0;j<H;j++){
      let u=-cx*co+(j-cy)*si,v=cx*si+(j-cy)*co
      for(let i=0;i<W;i++,k++,u+=co,v-=si){
        const z=depth[k]-z0
        const l=Math.abs(u+.76*z),m=Math.abs(v-.54*z)
        const d=Math.min(l-bar,m-bar,wide-l,tall-m)
        const t=Math.max(0,Math.min(1,.5+d*edge))
        const b=t*t*(3-2*t),f=1-b,n=4*k
        out[n]=dark[n]*f+bright[n]*b
        out[n+1]=dark[n+1]*f+bright[n+1]*b
        out[n+2]=dark[n+2]*f+bright[n+2]*b
      }
    }
    c.putImageData(output,0,0)
  }
  function draw([x,y,a,r]){
    const s=Math.min(w,h)
    r=clamp(r,.115,.312);a=clamp(a,-1.3,1.3)
    const dx=r*Math.cos(a)*s/w,dy=r*Math.sin(a)*s/h
    const border=Math.min(18,.065*s)
    x=clamp(x,border/w,1-border/w-dx)
    y=clamp(y,border/h-Math.min(0,dy),1-border/h-Math.max(0,dy))
    state=[x,y,a,r]
    controls.forEach((g,i)=>{
      g.style.left=(100*(x+i*dx))+'%'
      g.style.top=(100*(y+i*dy))+'%'
    })
    project()
  }
  function proof(value){
    compare=value
    sheet.classList.toggle('raw',compare)
    controls[0].setAttribute('aria-pressed',String(compare))
  }
  function toggle(){
    api.stop();proof(!compare);project()
    root.dispatchEvent(new CustomEvent('select',{detail:{index:compare?0:1},bubbles:true,composed:true}))
  }
  controls.forEach((g,i)=>{
    api.on(g,'pointerdown',e=>{
      if(drag||e.button!==0)return
      api.stop();proof(false)
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:state}
      g.setPointerCapture(e.pointerId)
      project()
    })
    api.on(g,'pointermove',e=>{
      if(drag?.id!==e.pointerId)return
      const [x,y,a,r]=drag.a
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y
      if(!i){draw([x+dx/w,y+dy/h,a,r]);return}
      const u=Math.cos(a)*r+dx/Math.min(w,h),v=Math.sin(a)*r+dy/Math.min(w,h)
      draw([x,y,Math.atan2(v,u),Math.hypot(u,v)])
    })
    api.on(g,'lostpointercapture',()=>drag=null)
    api.on(g,'keydown',e=>{
      if(e.key==='Escape'){api.stop();proof(false);draw(initial);return}
      if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)toggle();return}
      const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
      if(!dir)return
      api.stop();proof(false);e.preventDefault()
      const [x,y,a,r]=state,[u,v]=dir
      draw(i?[x,y,a+u*.043,r-v*.009]:[x+u*.016,y+v*.016,a,r])
    })
  })
  api.on(plate,'click',e=>{
    if(e.detail>1)return
    const box=plate.getBoundingClientRect()
    const dx=(e.clientX-box.x)/w,dy=(e.clientY-box.y)/h,[x,y,a,r]=state
    api.tween(360,t=>draw([dx+(x-dx)*(1-t)**3,dy+(y-dy)*(1-t)**3,a,r]))
  })
  api.on(plate,'dblclick',toggle)
  api.on(photo,'load',analyse)
  photo.src=p.images[0]||''
  api.resize(analyse)
  function seek(t){
    proof(false)
    const u=t*t*(3-2*t),v=Math.sin(u*Math.PI)
    draw([.434+.128*u+.115*v,.415+.154*u-.172*v,-.375+.82*u,.195+.093*v-.036*u])
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
