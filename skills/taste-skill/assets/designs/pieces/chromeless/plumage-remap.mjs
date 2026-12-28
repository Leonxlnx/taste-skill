export const meta={
  id:'plumage-remap',title:'Plumage remap',kind:'component',
  tags:['colour grading','hue histogram','selective hue','photography'],
  use:'Select an existing hue and redirect just that band of the photograph to a new hue. The radial histogram plots the chroma of the original pixels.',
  interaction:'Sample the photo or turn the inner fan to choose a source. Turn the outside ring to choose its replacement. Arrows rotate either control. Escape clears the grade.',
  ratio:1.55,
  defaults:{paper:'#131514',ink:'#ecefea',accent:'#ffffff',images:['@wild/4'],targetHue:319,band:38,duration:2600}
}
export function mount(root,p,api){
  api.css('.source,.dial{position:absolute;display:block;touch-action:none;user-select:none;outline-offset:-4px}.source{inset:0 auto 0 0;width:46%;height:100%;cursor:crosshair;object-fit:cover}.dial{right:1%;width:52%;height:100%;cursor:grab}.dial:active{cursor:grabbing}.dial [role]{outline:none}.dial [role]:focus-visible circle{stroke-width:6}@container (aspect-ratio < 1){.source{width:100%;height:47%}.dial{inset:auto 2% 1%;width:96%;height:51%}}')
  const pic=api.el('img',{class:'source',alt:'',draggable:false},root)
  const plate=api.el('canvas',{class:'source',tabindex:0,role:'button','aria-label':'Sample image colour. Enter chooses the next dominant hue.'},root)
  const ctx=plate.getContext('2d',{willReadFrequently:true})
  const dial=api.svg('svg',{class:'dial',viewBox:'-258 -258 516 516',role:'group','aria-label':'Hue distribution and replacement'},root)
  const {ink,paper,accent}=p
  const rad=Math.PI/180
  const mod=h=>(h%360+360)%360
  const pt=(h,r)=>[Math.cos((h-90)*rad)*r,Math.sin((h-90)*rad)*r]
  const arc=(a,b,r)=>'M'+pt(a,r).join(' ')+'A'+r+' '+r+' 0 0 1 '+pt(b,r).join(' ')
  const line=(d,stroke,w=1,o=1,g=dial)=>api.svg('path',{d,fill:'none',stroke,'stroke-width':w,opacity:o},g)
  const hue=h=>'hsl('+h+' 77% 60%)'
  const radii=[45,88,131,174]
  for(const r of radii)api.svg('circle',{r,stroke:ink,'stroke-width':1,opacity:.18,fill:'none'},dial)
  for(let i=0;i<360;i+=10)line('M'+pt(i,i%30?172:25)+'L'+pt(i,182),ink,1,i%30?.28:.16)
  const bins=Array.from({length:120},(_,i)=>{
    const h=i*3
    line(arc(h-1.42,h+1.42,207),hue(h),17)
    if(i%5===0)line('M'+pt(h,223)+'L'+pt(h,i%10?228:233),ink,1.3,.54)
    return line('',hue(h),3.6)
  })
  const band=Math.max(8,Math.min(89,Number(p.band)||38))
  const segment=api.svg('path',{fill:accent,opacity:.11},dial)
  const ray=line('',accent,1.8)
  const arrow=line('',accent,2.4)
  const knobs=['Source hue','Replacement hue'].map((name,i)=>{
    const g=api.svg('g',{role:'slider',tabindex:0,'aria-label':name,'aria-valuemin':0,'aria-valuemax':359},dial)
    api.svg('circle',{r:i?16:12,fill:paper,stroke:accent,'stroke-width':2.8},g)
    const core=api.svg('circle',{r:i?11:7},g)
    api.on(g,'keydown',e=>{
      const d={ArrowLeft:-1,ArrowRight:1,ArrowDown:-1,ArrowUp:1}[e.key]
      if(d){e.preventDefault();api.stop();change(i,(i?target:source)+d*(e.shiftKey?15:2));report()}
    })
    return {g,core}
  })
  const color=api.svg('g',{},dial)
  const left=api.svg('path',{d:'M0 -29A29 29 0 0 0 0 29Z'},color)
  const right=api.svg('path',{d:'M0 -29A29 29 0 0 1 0 29Z'},color)
  let source=350,target=mod(Number(p.targetHue)||0),original=source,active,ready=false
  let pixels,lo,range,degrees,peaks=[],sel=-1
  const table=new Float32Array(360*3)
  function change(which,h){
    if(which)target=mod(h)
    else source=mod(h)
    grade()
  }
  function report(){
    root.dispatchEvent(new CustomEvent('select',{detail:{index:mod(Math.round(source)),target:Math.round(target)},bubbles:true,composed:true}))
  }
  function grade(){
    segment.setAttribute('d',arc(source-band,source+band,181)+'L0 0Z')
    ray.setAttribute('d','M0 0L'+pt(source,168))
    arrow.setAttribute('d','M'+pt(source,168)+'Q'+pt(source,75)+' '+pt(target,207))
    knobs.forEach(({g,core},i)=>{
      const h=i?target:source
      g.setAttribute('transform','translate('+pt(h,i?207:168)+')')
      core.setAttribute('fill',hue(h))
      g.setAttribute('aria-valuenow',mod(Math.round(h)))
    })
    left.setAttribute('fill',hue(source));right.setAttribute('fill',hue(target))
    if(!pixels)return
    const delta=mod(target-source+180)-180
    for(let i=0;i<360;i++){
      const d=Math.abs(mod(i-source+180)-180)/band
      const u=Math.min(1,Math.max(0,(1-d)*1.6))
      const h=mod(i+delta*u*u*(3-2*u))/60
      for(let j=0;j<3;j++){
        const k=(5+h-2*j+6)%6
        table[i*3+j]=1-Math.max(0,Math.min(k,4-k,1))
      }
    }
    const a=pixels.data
    for(let i=0,j=0;i<lo.length;i++,j+=4){
      const o=degrees[i]*3,l=lo[i],c=range[i]
      a[j]=l+c*table[o];a[j+1]=l+c*table[o+1];a[j+2]=l+c*table[o+2]
    }
    ctx.putImageData(pixels,0,0)
  }
  function analyse(){
    if(!pic.naturalWidth)return
    const box=plate.getBoundingClientRect()
    const scale=Math.min(1.7,790/Math.max(1,box.width,box.height))
    const w=plate.width=Math.max(1,Math.round(box.width*scale)),h=plate.height=Math.max(1,Math.round(box.height*scale))
    const z=Math.max(w/pic.naturalWidth,h/pic.naturalHeight),a=pic.naturalWidth*z,b=pic.naturalHeight*z
    ctx.drawImage(pic,(w-a)/2,(h-b)/2,a,b)
    try{pixels=ctx.getImageData(0,0,w,h)}catch{pixels=null;return}
    lo=new Uint8Array(w*h);range=new Uint8Array(w*h);degrees=new Uint16Array(w*h)
    const hist=new Float64Array(120),data=pixels.data
    for(let n=0,i=0;n<lo.length;n++,i+=4){
      const r=data[i],g=data[i+1],b=data[i+2],hi=Math.max(r,g,b)
      lo[n]=Math.min(r,g,b)
      const c=range[n]=hi-lo[n]
      const angle=c===0?0:60*(hi===r?(g-b)/c:hi===g?2+(b-r)/c:4+(r-g)/c)
      degrees[n]=mod(Math.round(angle))
      hist[Math.round(degrees[n]/3)%120]+=c
    }
    const smooth=hist.map((v,i)=>v+.69*(hist[(i+119)%120]+hist[(i+1)%120])+.32*(hist[(i+118)%120]+hist[(i+2)%120]))
    const peak=Math.max(1,...smooth)
    peaks=[]
    for(const n of Array.from(smooth.keys()).sort((a,b)=>smooth[b]-smooth[a])){
      if(!peaks.some(h=>Math.abs(mod(h-n*3+180)-180)<25)&&smooth[n]>peak*.02)peaks.push(n*3)
    }
    if(!ready&&peaks.length){source=original=peaks[0];ready=true}
    bins.forEach((g,i)=>{
      const h=i*3,r=33+130*Math.pow(smooth[i]/peak,.36)
      g.setAttribute('d','M'+pt(h,31)+'L'+pt(h,r))
    })
    grade()
  }
  function input(e){
    const m=dial.getScreenCTM(),x=(e.clientX-m.e)/m.a,y=(e.clientY-m.f)/m.d
    if(!active)active={id:e.pointerId,i:Math.hypot(x,y)>186?1:0}
    change(active.i,Math.atan2(y,x)/rad+90)
  }
  api.on(dial,'pointerdown',e=>{
    if(active||e.button!==0)return
    api.stop();dial.setPointerCapture(e.pointerId);input(e)
  })
  api.on(dial,'pointermove',e=>{if(active?.id===e.pointerId)input(e)})
  api.on(dial,'lostpointercapture',()=>{active=null;report()})
  api.on(plate,'click',e=>{
    if(!pixels)return
    api.stop()
    const a=plate.getBoundingClientRect()
    const n=Math.floor((e.clientY-a.y)*plate.height/a.height)*plate.width+Math.floor((e.clientX-a.x)*plate.width/a.width)
    if(range[n]>8){change(0,degrees[n]);report()}
  })
  api.on(plate,'keydown',e=>{
    if((e.key==='Enter'||e.key===' ')&&peaks.length){
      e.preventDefault();api.stop();sel=(sel+1)%peaks.length;change(0,peaks[sel]);report()
    }
  })
  api.on(root,'keydown',e=>{if(e.key==='Escape'){api.stop();change(1,source);report()}})
  api.on(pic,'load',analyse)
  pic.src=p.images[0]||''
  api.resize(analyse)
  grade()
  function seek(t){
    source=original
    const u=t*t*(3-2*t)
    target=mod((Number(p.targetHue)||0)+145*u)
    grade()
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
