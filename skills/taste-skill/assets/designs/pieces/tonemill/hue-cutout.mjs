export const meta={
  id:'hue-cutout',title:'Hue cutout',kind:'component',ratio:1.55,
  tags:['art direction','food','selective colour','type occlusion'],
  use:'Cut one colour family out of a photograph and bring it in front of a masthead. The remaining picture prints in two inks. On a monochrome source the cut follows brightness.',
  interaction:'Pick a colour on the picture. Slide right to widen its range or left to narrow it. Left and right rotate hue, up and down adjust the range, and Enter compares the source.',
  defaults:{paper:'#fff8dc',ink:'#282322',accent:'#588916',font:'Anton, Impact, sans-serif',text:'ORTO',images:['@kitchen/0'],tolerance:23,duration:3200}
}
export function mount(root,p,api){
  api.css(`
    .cut{position:absolute;inset:0;background:var(--ink);touch-action:pan-y;cursor:crosshair;outline-offset:-5px;color:var(--paper);user-select:none}
    .cut>*{pointer-events:none;position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
    .cut:focus-visible{outline:2px solid var(--paper)}
    .cut text{font-family:var(--font);font-weight:400;letter-spacing:-.03em}
    .cut[data-original] :is(canvas,svg){display:none}
    .cut.keep img{filter:grayscale(1)}
    .cut.keep[data-original] img{filter:none}
  `)
  const field=api.el('div',{class:'cut',role:'slider',tabindex:0,'aria-label':'Colour in front of '+p.text+'. Up and down change the range. Enter shows the source.','aria-valuemin':0,'aria-valuemax':359},root)
  const photo=api.el('img',{alt:'',draggable:false},field)
  const back=api.el('canvas',{'aria-hidden':true},field)
  const title=api.svg('svg',{'aria-hidden':true},field)
  const word=api.svg('text',{x:0,y:0,fill:'var(--paper)','font-size':100,'text-anchor':'middle',textLength:400,lengthAdjust:'spacingAndGlyphs'},title,p.text)
  const cut=api.el('canvas',{'aria-hidden':true},field)
  const bg=back.getContext('2d',{willReadFrequently:true}),fg=cut.getContext('2d')
  const parse=c=>{
    bg.fillStyle=c;bg.fillRect(0,0,1,1)
    return Array.from(bg.getImageData(0,0,1,1).data).slice(0,3)
  }
  const dark=parse(p.ink),light=parse(p.paper),target=parse(p.accent)
  const wrap=h=>(Math.round(h)%360+360)%360
  const spread=d=>Math.round(Math.max(4,Math.min(83,d)))
  function hue(r,g,b){
    const high=Math.max(r,g,b),c=high-Math.min(r,g,b)
    if(!c)return 0
    return wrap(60*(r===high?(g-b)/c:g===high?2+(b-r)/c:4+(r-g)/c))
  }
  const start=hue(...target),band=spread(Number(p.tolerance)||23)
  let current=start,width=band,hold,mask,angles,strength,loaded=false,original=false,tonal=false,phase=null
  const table=new Float32Array(360)
  const sat=x=>Math.min(1,Math.max(0,x))
  function expose(h,d,show=false){
    current=tonal?Math.round(Math.max(0,Math.min(359,h))):wrap(h);width=spread(d);original=show
    field.toggleAttribute('data-original',show)
    if(mask&&!show){
      for(let j=0;j<360;j++){
        const distance=Math.abs(j-current)
        const u=sat((width+7-(tonal?distance:Math.min(distance,360-distance)))/12)
        table[j]=u*u*(3-2*u)
      }
      const rgba=mask.data
      for(let i=0,k=3;i<strength.length;i++,k+=4)rgba[k]=strength[i]*table[angles[i]]
      fg.putImageData(mask,0,0)
    }
    field.setAttribute('aria-valuenow',current)
    field.setAttribute('aria-valuetext',show?'Original photograph':tonal?'Brightness '+Math.round(current*100/359)+' percent, range plus or minus '+Math.round(width*100/359)+' percent':'Hue '+current+' degrees, range plus or minus '+width+' degrees')
  }
  function prepare(){
    if(!loaded||!field.clientWidth||!field.clientHeight)return
    const scale=Math.min(1.7,1050/Math.max(field.clientWidth,field.clientHeight),Math.sqrt(554000/(field.clientWidth*field.clientHeight)))
    const w=back.width=cut.width=Math.max(1,Math.round(field.clientWidth*scale))
    const h=back.height=cut.height=Math.max(1,Math.round(field.clientHeight*scale))
    const sw=Math.min(photo.naturalWidth,photo.naturalHeight*w/h),sh=Math.min(photo.naturalHeight,photo.naturalWidth*h/w)
    bg.fillStyle=p.ink;bg.fillRect(0,0,w,h)
    bg.drawImage(photo,(photo.naturalWidth-sw)/2,(photo.naturalHeight-sh)/2,sw,sh,0,0,w,h)
    try{mask=bg.getImageData(0,0,w,h)}
    catch{field.classList.add('keep');back.hidden=true;return}
    const data=mask.data,mono=bg.createImageData(w,h)
    angles=new Uint16Array(w*h);strength=new Uint8ClampedArray(w*h)
    let coloured=0
    for(let i=0,k=0;i<w*h;i++,k+=4){
      const r=data[k],g=data[k+1],b=data[k+2]
      const max=Math.max(r,g,b),chroma=max-Math.min(r,g,b)
      angles[i]=hue(r,g,b)
      strength[i]=255*sat((chroma-5)/21)*sat((chroma/(max||1)-.047)*7)
      if(strength[i]>56)coloured++
      const l=(r*.2126+g*.7152+b*.0722)/255
      for(let j=0;j<3;j++)mono.data[k+j]=dark[j]+(light[j]-dark[j])*l*.81
      mono.data[k+3]=255
    }
    tonal=coloured<w*h*.008
    if(tonal){
      for(let i=0,k=0;i<w*h;i++,k+=4){
        angles[i]=Math.round(359*(data[k]*.2126+data[k+1]*.7152+data[k+2]*.0722)/255)
        strength[i]=255
      }
    }
    field.setAttribute('aria-label',(tonal?'Brightness':'Colour')+' in front of '+p.text+'. Up and down change the range. Enter shows the source.')
    bg.putImageData(mono,0,0)
    if(phase==null)expose(current,width,original)
    else seek(phase)
  }
  api.resize((w,h)=>{
    title.setAttribute('viewBox','0 0 '+Math.max(1,w)+' '+Math.max(1,h))
    const letters=Math.max(1,Array.from(String(p.text)).length)
    const visual=Math.min(h*.68,w*2.7/Math.max(3,letters))
    word.setAttribute('transform','translate('+w*.5+' '+(h*.494+visual*.465)+') scale('+w*.835/400+' '+visual/88+')')
    prepare()
  })
  function commit(){
    root.dispatchEvent(new CustomEvent('select',{detail:{index:current,mode:tonal?'brightness':'hue',value:tonal?current/359:current,tolerance:tonal?width/359:width,original},bubbles:true,composed:true}))
  }
  function sample(e){
    const box=field.getBoundingClientRect()
    const x=Math.round((e.clientX-box.left)/box.width*(cut.width-1)),y=Math.round((e.clientY-box.top)/box.height*(cut.height-1))
    // Favour a nearby saturated pixel over a specular highlight or a deep shadow.
    let best=-1,selected=current
    const reach=Math.max(2,Math.round(Math.min(cut.width,cut.height)*.035))
    for(let v=Math.max(0,y-reach);v<=Math.min(cut.height-1,y+reach);v++){
      for(let u=Math.max(0,x-reach);u<=Math.min(cut.width-1,x+reach);u++){
        const k=v*cut.width+u
        const score=strength[k]-60*((v-y)**2+(u-x)**2)/(reach*reach)
        if(score>best&&strength[k]>0){best=score;selected=angles[k]}
      }
    }
    return selected
  }
  api.on(field,'pointerdown',e=>{
    if(!mask||hold||e.button)return
    phase=null;api.stop();hold={id:e.pointerId,x:e.clientX,from:[current,width,original],h:sample(e),span:field.getBoundingClientRect().width}
    field.setPointerCapture(e.pointerId)
    expose(hold.h,width)
  })
  api.on(field,'pointermove',e=>{
    if(hold?.id!==e.pointerId)return
    const next=spread(hold.from[1]+(e.clientX-hold.x)*132/hold.span)
    if(next!==width)expose(hold.h,next)
  })
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(field,name,e=>{
    if(hold?.id!==e.pointerId)return
    if(name!=='pointerup')expose(...hold.from)
    else commit()
    hold=null
  })
  api.on(field,'keydown',e=>{
    const d=e.shiftKey?1:5
    const value={ArrowLeft:[current-d,width],ArrowRight:[current+d,width],ArrowUp:[current,width+d],ArrowDown:[current,width-d],Home:[0,width],End:[359,width],Escape:[start,band],Enter:[current,width,!original],' ':[current,width,!original]}[e.key]
    if(!value)return
    e.preventDefault();phase=null;api.stop();expose(...value);commit()
  })
  api.on(photo,'load',()=>{loaded=true;prepare()})
  if(p.images?.[0])photo.src=p.images[0]
  expose(start,band)
  function seek(t){
    phase=t
    const q=.5-.5*Math.cos(t*Math.PI)
    expose(start*(1-q)+(tonal?266:2)*q,band+13*Math.sin(t*Math.PI)**2-7*q)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
