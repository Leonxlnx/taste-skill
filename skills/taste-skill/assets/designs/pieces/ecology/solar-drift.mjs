export const meta={
  id:'solar-drift',title:'Solar drift',kind:'component',ratio:1.85,
  tags:['daylight','coast','photography','time'],
  use:'Trace local clock time along a schematic daylight arc between two supplied times, expressed in decimal hours.',
  interaction:'Scrub across the water to move through a day. Arrow keys move by five minutes and Home or End finds first or last light.',
  defaults:{paper:'#102539',ink:'#fff8e6',accent:'#ffdb71',font:'DM Sans, sans-serif',images:['@coast/5'],sunrise:5.75,sunset:19.5,hour:15.5,horizon:.56,duration:5400}
}

export function mount(root,p,api){
  api.css('.sky,.sky img,.sky svg,.sky::before{position:absolute;inset:0;width:100%;height:100%}.sky{background:var(--paper);cursor:ew-resize;touch-action:pan-y;outline-offset:-4px;user-select:none;isolation:isolate}.sky img{z-index:-2;object-fit:cover;pointer-events:none}.sky::before{content:"";z-index:-1;background:linear-gradient(to bottom,rgba(0,0,0,.24),transparent 42%,rgba(0,0,0,.29) 79%,transparent)}.sky text{letter-spacing:-.04em;font-variant-numeric:tabular-nums;paint-order:stroke;stroke:#06121a28;stroke-width:.05em}.sky:focus-visible{outline:2px solid var(--ink)}')
  const clamp=k=>Math.min(1,Math.max(0,k))
  const minute=hours=>Math.round(clamp((Number(hours)||0)/24)*1440)
  const dawn=Math.min(1439,minute(p.sunrise))
  const dusk=Math.max(dawn+1,minute(p.sunset))
  const start=Math.min(dusk,Math.max(dawn,minute(p.hour)))
  const horizon=Math.min(.83,Math.max(.39,Number(p.horizon)||.68))
  const format=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
  const span=dusk-dawn
  const scene=api.el('div',{class:'sky',role:'slider',tabindex:0,'aria-label':'Local time, sunrise '+format(dawn)+', sunset '+format(dusk),'aria-valuemin':dawn,'aria-valuemax':dusk},root)
  const photo=p.images?.[0]&&api.el('img',{src:p.images[0],alt:'',draggable:false},scene)
  if(photo)api.on(photo,'error',()=>{photo.hidden=true})
  const svg=api.svg('svg',{'aria-hidden':true,'text-anchor':'middle',fill:'var(--ink)'},scene)
  const baseline=api.svg('path',{stroke:'var(--ink)',opacity:.65},svg)
  const arc=api.svg('path',{fill:'none',stroke:'var(--ink)','stroke-linecap':'round'},svg)
  const track=api.svg('path',{stroke:'var(--ink)',fill:'none','stroke-linecap':'round'},svg)
  const first=api.svg('text',{},svg,format(dawn)),last=api.svg('text',{},svg,format(dusk))
  const ticks=api.svg('g',{},svg)
  const ray=api.svg('line',{stroke:'var(--accent)','stroke-dasharray':'2 4'},svg)
  const glint=api.svg('g',{stroke:'var(--accent)','stroke-linecap':'round'},svg)
  const wavelets=Array.from({length:34},(_,i)=>api.svg('line',{opacity:.93-i*.023},glint))
  const disc=api.svg('circle',{fill:'var(--accent)'},svg)
  const time=api.svg('text',{'font-weight':500},svg)
  let w=0,h=0,size=0,x0=0,x1=0,y0=0,R=0,rise=0,now=start
  function attrs(el,obj){for(const [k,v] of Object.entries(obj))el.setAttribute(k,v)}
  function at(t){return [x0+t*(x1-x0),y0-rise*4*t*(1-t)]}
  function draw(m){
    now=Math.max(dawn,Math.min(dusk,m))
    const t=(now-dawn)/span
    const [x,y]=at(t)
    const sun=Math.sin(Math.PI*t)
    const tm=format(Math.round(now))
    if(photo){
      photo.style.opacity=.41+.4*sun
      photo.style.filter='saturate('+(1-.25*sun)+') sepia('+(.41-.41*sun)+')'
    }
    attrs(track,{d:'M'+x0+' '+y0+' Q'+(x0+x)/2+' '+(y0-2*rise*t)+' '+x+' '+y})
    attrs(ray,{x1:x,x2:x,y1:y,y2:y0})
    attrs(disc,{cx:x,cy:y,r:R})
    attrs(time,{x,y:y-1.6*R})
    time.textContent=tm
    // A foreshortened reflection broken up by short horizontal wave crests.
    glint.setAttribute('transform','translate('+x+' '+y0+')')
    for(let i=0;i<wavelets.length;i++){
      const u=(i+1)/wavelets.length
      const dz=(h-y0)*(.018+.93*u**1.41)
      const width=R*(.94+.34*u)*(.58+.32*Math.sin(i*17.2+t*19)+.15*Math.cos(i*13.85-t*7))
      const dx=R*(.13+.73*u)*Math.sin(i*24.4+t*26)
      attrs(wavelets[i],{x1:dx-width,x2:dx+width,y1:dz,y2:dz,'stroke-width':Math.max(.65,R*(.035+.13*u))})
    }
    first.setAttribute('opacity',clamp((t-.05)*13))
    last.setAttribute('opacity',clamp((.95-t)*13))
    const rounded=Math.round(now)
    if(scene.getAttribute('aria-valuenow')!==String(rounded)){
      attrs(scene,{'aria-valuenow':rounded,'aria-valuetext':tm})
      root.dispatchEvent(new CustomEvent('solar-change',{detail:{hour:rounded/60,time:tm},bubbles:true,composed:true}))
    }
  }
  api.resize((width,height)=>{
    w=width;h=height
    size=Math.min(w,1.435*h)
    x0=size*.114
    x1=w-x0
    y0=h*horizon
    R=size*.034
    rise=Math.max(h*.13,y0-Math.max(.185*h,size*.136))
    const thin=Math.max(.75,size*.0013)
    svg.setAttribute('viewBox','0 0 '+Math.max(1,w)+' '+Math.max(1,h))
    attrs(baseline,{d:'M0 '+y0+'H'+w,'stroke-width':thin})
    attrs(arc,{d:'M'+x0+' '+y0+' Q'+w/2+' '+(y0-2*rise)+' '+x1+' '+y0,'stroke-width':thin*1.6,'stroke-dasharray':thin+' '+thin*5})
    attrs(track,{'stroke-width':thin*1.55})
    attrs(ray,{'stroke-width':thin})
    attrs(first,{x:x0,y:y0+size*.069,'font-size':size*.031})
    attrs(last,{x:x1,y:y0+size*.069,'font-size':size*.031})
    attrs(time,{'font-size':size*.052})
    ticks.replaceChildren()
    const marks=[0,1]
    for(let m=Math.floor(dawn/60)*60+60;m<dusk;m+=60)marks.push((m-dawn)/span)
    for(const t of marks){
      const [x,y]=at(t)
      api.svg('circle',{cx:x,cy:y,r:Math.max(1,t===0||t===1?size*.0055:size*.0029)},ticks)
    }
    draw(now)
  })
  let drag=null
  function sample(e){
    const x=e.clientX-scene.getBoundingClientRect().left
    return dawn+span*clamp((x-x0)/Math.max(x1-x0,1))
  }
  api.on(scene,'pointerdown',e=>{
    if(e.button!==0||drag!==null)return
    drag=e.pointerId
    scene.setPointerCapture(drag)
    const a=now,b=sample(e)
    api.tween(390,t=>draw(a+(b-a)*(1-(1-t)**3)))
  })
  api.on(scene,'pointermove',e=>{if(e.pointerId===drag){api.stop();draw(sample(e))}})
  api.on(scene,'lostpointercapture',()=>{drag=null})
  api.on(scene,'keydown',e=>{
    const jump=e.shiftKey?60:5
    const target={Home:dawn,End:dusk,ArrowRight:now+jump,ArrowUp:now+jump,ArrowLeft:now-jump,ArrowDown:now-jump}[e.key]
    if(target!==undefined){e.preventDefault();api.stop();draw(Math.round(target))}
  })
  function seek(t){draw(dawn+span*(.5-.5*Math.cos(t*Math.PI)))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
