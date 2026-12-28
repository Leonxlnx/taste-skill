export const meta={
  id:'sidereal-negative',title:'Sidereal negative',kind:'component',ratio:1.75,
  tags:['star trails','exposure','skyline','landscape','photography'],
  use:'Compose a simulated star-trail exposure over a landscape. A generated sky turns about the chosen pole once per 24 sidereal hours. Use a dark skyline against a light sky.',
  interaction:'Place the pole by touching the sky or using the arrows. Drag the exposure scale to change how long the star trails run.',
  defaults:{font:'Manrope, sans-serif',paper:'#070e29',ink:'#fcf5e3',accent:'#ffb994',images:['@alpine/9'],alt:'Mountain ridges below a turning night sky',
    poleX:.39,poleY:.29,minutes:155,stars:255,threshold:142,duration:3500}
}
export function mount(root,p,api){
  api.css(`
    .scene{position:absolute;inset:0;cursor:crosshair;touch-action:pan-y}
    .scene:focus-visible{outline-offset:-5px}
    .scope, .sky{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .scene:after{content:'';position:absolute;inset:64% 0 0;background:linear-gradient(transparent,color-mix(in srgb,var(--paper) 66%,transparent))}
    .time{position:absolute;inset:auto 0 5.5%;display:flex;align-items:center;justify-content:center;gap:3cqw;font-variant-numeric:tabular-nums}
    .label{font-size:min(5.1cqw,8cqh);font-weight:500;letter-spacing:-.05em;line-height:1;white-space:nowrap;min-width:4.15em;text-align:end}
    .label small{font-size:.52em;letter-spacing:0;margin-inline:.1em .48em}
    .exposure{position:relative;width:min(42cqw,94cqh);height:max(30px,8cqh);cursor:ew-resize;touch-action:pan-y}
    .exposure svg{position:absolute;inset:18% 0;width:100%;height:64%}
    .exposure i{position:absolute;inset:5% auto 5%;width:2px;transform:translateX(-1px);background:var(--accent)}
    @container(aspect-ratio < 1/1){
      .time{flex-direction:column-reverse;gap:1cqh}
      .label{font-size:9cqw;text-align:center}
      .exposure{width:72cqw}
    }
  `)
  const scene=api.el('div',{class:'scene',role:'button',tabindex:0,'aria-label':'Set the pole of the sky with arrow keys. Press Enter to recenter.'},root)
  const base=api.el('canvas',{class:'scope',role:'img','aria-label':p.alt},scene)
  const front=api.el('canvas',{class:'sky','aria-hidden':true},scene)
  const picture=api.el('img',{src:p.images?.[0],alt:p.alt,draggable:false})
  const back=base.getContext('2d'),c=front.getContext('2d')
  const mask=api.el('canvas'),m=mask.getContext('2d',{willReadFrequently:true})
  const time=api.el('div',{class:'time'},root)
  const slider=api.el('div',{class:'exposure',role:'slider',tabindex:0,'aria-label':'Sidereal exposure in minutes','aria-valuemin':5,'aria-valuemax':720},time)
  const ticks=api.svg('svg',{viewBox:'0 0 480 30',preserveAspectRatio:'none','aria-hidden':true},slider)
  let path=''
  for(let i=0;i<=48;i++)path+='M'+(10*i)+' '+(i%4?9:0)+'v'+(i%4?12:30)
  api.svg('path',{d:path,stroke:'currentColor','stroke-width':1.8},ticks)
  const needle=api.el('i',{},slider)
  const label=api.el('div',{class:'label','aria-hidden':true},time)
  const hrs=api.el('span',{},label)
  api.el('small',{},label,'h')
  const mins=api.el('span',{},label)
  api.el('small',{},label,'min')
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,Number(n)||0))
  const initial=clamp(p.minutes,5,720),px=clamp(p.poleX,-.2,1.2),py=clamp(p.poleY,-.25,.78)
  let w=0,h=0,x=px,y=py,exposure=initial,skyDrag=null,scaleDrag=null
  let seed=9034
  const rand=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296)
  const stars=Array.from({length:Math.round(clamp(p.stars,20,600))},()=>({
    phase:rand()*Math.PI*2,r:.022+rand()**1.25*1.1,magnitude:rand()**3,temperature:rand()
  }))
  function landscape(){
    if(!w||!h)return
    const ow=picture.naturalWidth,oh=picture.naturalHeight
    const threshold=clamp(p.threshold,0,255)
    // Only the mask needs a readback. A remote image can still be displayed if it disallows pixel access.
    const mw=mask.width=Math.min(w,880),mh=mask.height=Math.max(1,Math.round(h*mw/w))
    const z=ow&&oh?Math.max(w/ow,h/oh):0
    const dx=(w-ow*z)/2,dy=(h-oh*z)*.55
    const gradient=back.createLinearGradient(0,0,0,h*.72)
    gradient.addColorStop(0,p.paper);gradient.addColorStop(.55,'#263f65');gradient.addColorStop(1,p.accent)
    back.fillStyle=gradient;back.fillRect(0,0,w,h)
    let sampled=false
    if(z){
      m.drawImage(picture,dx*mw/w,dy*mh/h,ow*z*mw/w,oh*z*mh/h)
      try{
        const photo=m.getImageData(0,0,mw,mh),data=photo.data
        // Snow in a bright saddle can exceed a fixed threshold. Look for its first
        // sustained change from sky colour as well as a dark foreground.
        const cutoff=new Int32Array(mw),column=new Float32Array(mh)
        const stride=Math.max(2,Math.round(mh/250))
        for(let i=0;i<mw;i++){
          for(let j=0;j<mh;j++){
            const offset=(i+j*mw)*4
            column[j]=data[offset]*.62+data[offset+1]*.3+data[offset+2]*.08
          }
          let j=Math.max(stride,Math.floor(mh*.15))
          for(;j<Math.min(mh-stride,mh*.86);j++){
            const ground=(column[j]+column[j+1]+column[j+stride]) / 3
            if((ground<threshold&&column[j]<threshold+10)||
               (column[j-stride]-ground>34&&column[j-stride]-column[j]>16))break
          }
          cutoff[i]=j
        }
        // Remove isolated downward spikes without softening the silhouette.
        for(let i=1;i<mw;i++)cutoff[i]=Math.min(cutoff[i],cutoff[i-1]+3)
        for(let i=mw-2;i>=0;i--)cutoff[i]=Math.min(cutoff[i],cutoff[i+1]+3)
        for(let i=0;i<mw;i++){
          const boundary=Math.max(0,cutoff[i])
          for(let j=0;j<mh;j++){
            const q=(j*mw+i)*4
            data[q]=data[q+1]=data[q+2]=255
            data[q+3]=j<boundary?255:j===boundary?100:0
          }
        }
        m.putImageData(photo,0,0);sampled=true
      }catch{}
      back.drawImage(picture,dx,dy,ow*z,oh*z)
      back.fillStyle=p.paper;back.globalAlpha=.27;back.fillRect(0,0,w,h);back.globalAlpha=1
    }
    if(!sampled){
      mask.width=mw
      const fade=m.createLinearGradient(0,mh*.38,0,mh*.7)
      fade.addColorStop(0,'white');fade.addColorStop(1,'transparent')
      m.fillStyle=fade;m.fillRect(0,0,mw,mh)
    }
    back.globalCompositeOperation='destination-out'
    back.drawImage(mask,0,0,w,h)
    back.globalCompositeOperation='destination-over'
    back.fillStyle=gradient;back.fillRect(0,0,w,h)
    back.globalCompositeOperation='source-over'
  }
  function expose(minutes){
    exposure=Math.round(clamp(minutes,5,720))
    hrs.textContent=Math.floor(exposure/60)
    mins.textContent=String(exposure%60).padStart(2,'0')
    slider.setAttribute('aria-valuenow',exposure)
    slider.setAttribute('aria-valuetext',hrs.textContent+' hours '+mins.textContent+' minutes')
    needle.style.left=(exposure-5)/715*100+'%'
    if(!w||!h)return
    c.clearRect(0,0,w,h)
    const sweep=Math.PI*exposure/720,unit=Math.max(.65,Math.min(w,h)/600)
    c.save()
    c.translate(x*w,y*h)
    c.lineCap='round'
    for(const star of stars){
      const r=star.r*Math.hypot(w,h),a=star.phase
      c.strokeStyle=star.temperature>.83?p.accent:star.temperature<.32?'#b8dafa':p.ink
      c.globalAlpha=.15+star.magnitude*.74
      c.lineWidth=unit*(.54+star.magnitude*1.02)
      c.beginPath();c.arc(0,0,r,a,a+sweep);c.stroke()
      c.globalAlpha=Math.min(1,c.globalAlpha*1.6);c.lineWidth*=1.24
      c.beginPath();c.arc(0,0,r,a+sweep-.001,a+sweep);c.stroke()
    }
    c.globalAlpha=1;c.fillStyle=p.ink
    c.beginPath()
    for(let i=0;i<8;i++){
      const d=(i%2?2:8)*unit
      c.lineTo(Math.cos(i*Math.PI/4)*d,Math.sin(i*Math.PI/4)*d)
    }
    c.fill();c.restore()
    c.globalCompositeOperation='destination-in';c.drawImage(mask,0,0,w,h)
    c.globalCompositeOperation='source-over'
  }
  function position(e){
    const r=scene.getBoundingClientRect()
    x=clamp((e.clientX-r.left)/(r.width||1),0,1)
    y=clamp((e.clientY-r.top)/(r.height||1),0,.57)
    expose(exposure)
  }
  api.on(scene,'pointerdown',e=>{
    if(e.button||skyDrag!=null)return
    api.stop();scene.setPointerCapture(skyDrag=e.pointerId);position(e)
  })
  api.on(scene,'pointermove',e=>{if(e.pointerId===skyDrag)position(e)})
  api.on(scene,'lostpointercapture',()=>{skyDrag=null})
  api.on(scene,'keydown',e=>{
    const d=e.shiftKey?.1:.025
    const delta={ArrowLeft:[-d,0],ArrowRight:[d,0],ArrowUp:[0,-d],ArrowDown:[0,d],Enter:[px-x,py-y],' ':[px-x,py-y]}[e.key]
    if(!delta)return
    e.preventDefault();api.stop()
    x=clamp(x+delta[0],-.2,1.2);y=clamp(y+delta[1],-.25,.78)
    expose(exposure)
  })
  function set(e){
    const r=slider.getBoundingClientRect()
    expose(5+715*(e.clientX-r.left)/(r.width||1))
  }
  api.on(slider,'pointerdown',e=>{
    if(e.button||scaleDrag!=null)return
    api.stop();slider.setPointerCapture(scaleDrag=e.pointerId);set(e)
  })
  api.on(slider,'pointermove',e=>{if(e.pointerId===scaleDrag)set(e)})
  api.on(slider,'lostpointercapture',()=>{scaleDrag=null})
  api.on(slider,'keydown',e=>{
    const d=e.shiftKey?30:5
    const t={ArrowLeft:exposure-d,ArrowRight:exposure+d,ArrowUp:exposure+d,ArrowDown:exposure-d,Home:5,End:720}[e.key]
    if(t==null)return
    e.preventDefault();api.stop();expose(t)
  })
  api.on(picture,'load',()=>{landscape();expose(exposure)})
  api.resize((width,height)=>{
    const density=Math.min(2,1920/Math.max(1,width,height))
    w=front.width=base.width=Math.round(width*density);h=front.height=base.height=Math.round(height*density)
    landscape();expose(exposure)
  })
  function seek(t){
    x=px;y=py
    expose(initial+(620-initial)*(.5-.5*Math.cos(t*Math.PI)))
  }
  return{seek,play(){api.tween(p.duration,seek)}}
}
