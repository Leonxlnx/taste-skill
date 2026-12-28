export const meta={
  id:'brass-meridian',title:'Brass meridian',kind:'component',ratio:1.64,
  tags:['timeline','museum','archive','ruler','photography'],
  use:'Browse dated objects by pulling their years along a bowed brass scale.',
  interaction:'Pull the scale sideways and release to settle on a year, tap a graduation or use the arrow keys.',
  defaults:{paper:'#141212',ink:'#f6efdb',accent:'#e9be73',font:'"Bodoni Moda",Georgia,serif',
    years:['1891','1893','1896','1898','1899','1905','1909','1910'],
    works:['Armchair','Glass Vase','Mushroom Night Lamp','Poppy Inkwell','Nautilus Reading Lamp','Grape Trellis Shade','Frogs and Lily Pads','Daffodil Table Lamp'],
    images:['@studio/0','@studio/3','@studio/4','@studio/5','@studio/8','@studio/6','@studio/1','@studio/2'],duration:3950}
}
export function mount(root,p,api){
  const years=(Array.isArray(p.years)&&p.years.length?p.years:meta.defaults.years).map(String)
  const n=years.length,clip=x=>Math.max(0,Math.min(n-1,x)),start=clip(4)
  const names=years.map((_,i)=>String(p.works?.[i]??''))
  let position=start,selected=start,drag=null,w=1,h=1,step=1,radius=1
  api.css(`
    .meridian{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y pinch-zoom}
    .meridian:active{cursor:grabbing}
    .meridian:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
    .exhibit,.arc{position:absolute;inset:0;pointer-events:none}
    .exhibit img{position:absolute;width:55%;height:81%;right:0;top:-2%;object-fit:contain;mask-image:radial-gradient(ellipse 52% 56%,black 58%,transparent 100%)}
    .label{position:absolute;left:6.5%;width:43%;top:38%;text-align:center;line-height:1.02;white-space:nowrap;transform:translateY(-50%)}
    .year{display:inline-block;font-size:min(19cqw,35cqh);letter-spacing:-.08em;line-height:1.08;padding-right:.08em}
    .work{font:400 min(2.6cqw,5.2cqh)/1.2 "Newsreader",Georgia,serif;letter-spacing:-.03em;display:block;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;padding:.6em 0 .2em;color:var(--accent)}
    .arc{width:100%;height:100%;color:var(--accent)}
    .arc text{fill:currentColor;font:400 min(1.7cqw,3cqh) "IBM Plex Mono",monospace}
    @container (aspect-ratio < 11/10){
      .exhibit img{width:100%;height:56%;top:-1%}
      .label{width:90%;left:5%;top:63%}
      .year{font-size:min(21cqw,15cqh)}
      .work{font-size:min(5.1cqw,4.2cqh);padding-top:.18em}
      .arc text{font-size:min(3cqw,2.7cqh)}
    }
  `)
  const box=api.el('div',{class:'meridian',role:'slider',tabindex:0,'aria-label':'Object by starting year','aria-valuemin':0,'aria-valuemax':n-1},root)
  const items=years.map((year,i)=>{
    const panel=api.el('div',{class:'exhibit','aria-hidden':true},box)
    const photo=api.el('img',{src:p.images?.[i%p.images?.length],alt:'',draggable:false},panel)
    const label=api.el('div',{class:'label'},panel)
    const date=api.el('span',{class:'year'},label,year)
    api.el('span',{class:'work'},label,names[i])
    return {panel,photo,label,date}
  })
  const dial=api.svg('svg',{class:'arc','aria-hidden':true},box)
  const track=api.svg('g',{},dial)
  const base=api.svg('path',{fill:'none',stroke:'currentColor',opacity:.45},track)
  const ticks=api.svg('path',{fill:'none',stroke:'currentColor',opacity:.65},track)
  const marks=years.map(y=>api.svg('text',{'text-anchor':'middle'},track,y))
  const needle=api.svg('path',{fill:'currentColor'},dial)
  function draw(v){
    position=clip(v)
    track.setAttribute('transform','translate('+w/2+' '+(.802*h+radius)+') rotate('+(-position*step/radius*180/Math.PI)+')')
    items.forEach(({panel,photo,label},i)=>{
      const d=i-position,q=Math.max(0,1-Math.abs(d))
      panel.style.visibility=q?'visible':'hidden'
      panel.style.opacity=q*q*(3-2*q)
      label.style.transform='translateY('+(-50+d*45)+'%)'
      photo.style.transform='translateX('+(d*12)+'%) scale('+(1-.1*(1-q))+')'
    })
  }
  function geometry(width,height){
    w=Math.max(1,width);h=Math.max(1,height)
    step=Math.max(.148*w,Math.min(70,.25*w));radius=Math.max(w*1.35,w*w/(.69*h),step*(n+1)/2.75)
    const y=.802*h,x=w/2
    const lens=Math.min(.09*h,step*.54)
    const rad=(v,len)=>[Math.sin(v*step/radius)*(radius-len),-Math.cos(v*step/radius)*(radius-len)]
    const edge=(w/step)*.6
    base.setAttribute('d','M'+rad(-edge,0)+' A '+radius+' '+radius+' 0 0 1 '+rad(n-1+edge,0))
    let d=''
    for(let i=-Math.ceil(edge*10);i<=10*(n-1)+Math.ceil(edge*10);i++){
      const len=i%10===0?.85:i%5===0?.56:.26
      d+='M'+rad(i/10,0)+' L'+rad(i/10,len*lens)
    }
    ticks.setAttribute('d',d)
    marks.forEach((m,i)=>{
      m.setAttribute('transform','rotate('+(i*step/radius*180/Math.PI)+') translate(0 '+(-radius+1.38*lens)+')')
      m.removeAttribute('textLength')
      const len=m.getComputedTextLength()
      if(len>step*.9){m.setAttribute('textLength',step*.9);m.setAttribute('lengthAdjust','spacingAndGlyphs')}
      else {m.removeAttribute('textLength');m.removeAttribute('lengthAdjust')}
    })
    needle.setAttribute('d','M'+x+' '+(y-.55*lens)+' l'+.08*lens+' '+.21*lens+' L'+x+' '+(y+.94*lens)+' L'+(x-.08*lens)+' '+(y-.34*lens)+'Z')
    items.forEach(({label,date})=>{
      const fit=Math.min(1,label.offsetWidth/Math.max(1,date.offsetWidth))
      date.style.transformOrigin='left center'
      date.style.transform='scaleX('+fit+')'
    })
    draw(position)
  }
  function describe(index){
    selected=index
    box.setAttribute('aria-valuenow',index)
    box.setAttribute('aria-valuetext',years[index]+' '+names[index])
  }
  function settle(v,signal=true){
    const from=position,index=clip(Math.round(v))
    describe(index)
    api.tween(Math.min(725,p.duration*.113+Math.abs(from-index)*60),t=>draw(from+(index-from)*(1-(1-t)**4)))
    if(signal)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function read(e){const r=box.getBoundingClientRect();return (e.clientX-r.left)*w/(r.width||1)}
  api.on(box,'pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    api.stop();box.focus({preventScroll:true});box.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:read(e),from:position,moved:false}
  })
  api.on(box,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const delta=drag.x-read(e)
    if(!drag.moved&&Math.abs(delta)<4)return
    drag.moved=true
    draw(drag.from+delta/step)
  })
  api.on(box,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    const offset=Math.asin((read(e)-w*.5)/radius)*radius/step
    const v=drag.moved?position:position+offset
    drag=null;settle(v)
  })
  api.on(box,'lostpointercapture',e=>{
    if(e.pointerId===drag?.id){drag=null;settle(selected,false)}
  })
  api.on(box,'keydown',e=>{
    const v=({ArrowLeft:selected-1,ArrowRight:selected+1,ArrowDown:selected-1,ArrowUp:selected+1,Home:0,End:n-1,Enter:selected,' ':selected})[e.key]
    if(Number.isFinite(v)){e.preventDefault();settle(v)}
  })
  api.resize(geometry);describe(start)
  root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)geometry(w,h)})
  function seek(t){
    const path=[start,clip(start-2),n-1],s=t*2,k=Math.min(1,Math.floor(s))
    const u=Math.min(1,(s-k)*1.23)
    draw(path[k]+(path[k+1]-path[k])*u*u*(3-2*u))
    describe(Math.round(position))
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
