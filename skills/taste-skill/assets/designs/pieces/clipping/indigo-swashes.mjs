export const meta={
  id:'indigo-swashes',title:'Indigo swashes',kind:'component',ratio:1.75,
  tags:['width tool','pressure','ink','variable stroke'],
  use:'Taper a calligraphic stroke through three independently adjustable width stops.',
  interaction:'Pull either side of a stop across the blue stroke. Tab between stops and use the arrows to change width.',
  defaults:{paper:'#fff8e9',ink:'#251b8a',accent:'#fd4332',font:'IBM Plex Mono, monospace',widths:[42,97,62],duration:3400}
}
export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;overflow:visible;user-select:none} .grip{cursor:ns-resize;touch-action:none;outline:none} .grip:focus-visible .target,.grip:hover .target{stroke-width:4;fill:var(--accent)}')
  const s=api.svg('svg',{viewBox:'0 0 640 366',role:'group','aria-label':'Ink stroke width'},root)
  const ink='var(--ink)',paper='var(--paper)',red='var(--accent)'
  const path=(g,a)=>api.svg('path',a,g)
  const limits=n=>Math.min(116,Math.max(12,Math.round(n)))
  const original=meta.defaults.widths.map((v,i)=>limits(Number(p.widths?.[i])||v))
  const stops=[.225,.49,.765],PI=Math.PI
  // A continuous pen skeleton. Width is measured perpendicular to its tangent.
  function sample(t){
    const phi=(t-.135)*PI*2.7
    const x=18+605*t,y=196-87*Math.sin(phi)-53*(t-.5)
    const dy=-87*PI*2.7*Math.cos(phi)-53,L=Math.hypot(dy,605)
    return {x,y,nx:-dy/L,ny:605/L}
  }
  const skeleton=Array.from({length:201},(_,i)=>sample(i/200))
  const contour=path(s,{fill:ink})
  const under=path(s,{fill:'none',stroke:'#fff','stroke-width':2.8,opacity:.87})
  const spine=path(s,{fill:'none',stroke:red,'stroke-width':1.45})
  const line='M'+skeleton.map(o=>o.x+','+o.y).join('L')
  for(const el of [under,spine])el.setAttribute('d',line)
  let current=original.slice(),selected=1
  const tools=stops.map((t,i)=>{
    const c=sample(t),g=api.svg('g',{class:'grip',tabindex:0,role:'slider','aria-label':['Entry width','Middle width','Exit width'][i],'aria-valuemin':12,'aria-valuemax':116,'aria-orientation':'vertical',transform:'translate('+c.x+' '+c.y+') rotate('+(-Math.atan2(c.nx,c.ny)*180/PI)+')'},s)
    const shaft=path(g,{stroke:red,'stroke-width':2})
    const hit=api.svg('rect',{x:-23,width:46,fill:'transparent'},g)
    const balls=[-1,1].map(()=>api.svg('circle',{r:5.7,class:'target',stroke:red,'stroke-width':2.4,fill:paper},g))
    api.svg('rect',{x:-4,y:-4,width:8,height:8,stroke:'#fff',fill:red,'stroke-width':1.5},g)
    let id=null
    function pull(e){
      if(id!==e.pointerId)return
      const pt=s.createSVGPoint()
      pt.x=e.clientX;pt.y=e.clientY
      const loc=pt.matrixTransform(g.getScreenCTM().inverse())
      current[i]=limits(Math.abs(loc.y)*2);draw()
    }
    api.on(g,'pointerdown',e=>{
      if(e.button!==0||id!==null)return
      api.stop();id=e.pointerId;g.setPointerCapture(id);selected=i;g.focus({preventScroll:true});pull(e)
    })
    api.on(g,'pointermove',pull)
    api.on(g,'lostpointercapture',()=>{id=null})
    api.on(g,'focus',()=>{selected=i;draw()})
    api.on(g,'keydown',e=>{
      const key=e.key,delta={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[key]
      if(!delta&&key!=='Home'&&key!=='End')return
      e.preventDefault();api.stop();selected=i
      current[i]=key==='Home'?12:key==='End'?116:limits(current[i]+delta*(e.shiftKey?10:2));draw()
    })
    return {g,c,shaft,hit,balls}
  })
  const note=api.svg('g',{'pointer-events':'none'},s)
  api.svg('rect',{x:-35,y:-14,width:70,height:28,rx:4,fill:red},note)
  const value=api.svg('text',{fill:'#fff',y:5.5,'font-weight':600,'font-size':15,'text-anchor':'middle'},note)
  // Hovering width-tool cursor with opposing nib marks.
  const cursor=api.svg('g',{'pointer-events':'none'},s)
  path(cursor,{d:'M0 0 3 28 10 21 15 33 21 30 15 18 25 18Z',fill:'#161826',stroke:'#fff','stroke-width':2.6,'stroke-linejoin':'round'})
  path(cursor,{d:'M26 27H43M29 23L25 27 29 31M40 23L44 27 40 31',fill:'none',stroke:'#151829','stroke-width':2.3})
  let previous=null,chosen=-1,emitting=false
  function draw(){
    const changed=!previous||current.some((v,i)=>previous[i]!==v)
    if(!changed&&chosen===selected)return
    const announce=changed&&previous!==null&&!emitting
    chosen=selected
    if(changed)previous=current.slice()
    const widths=[0,...current,0],at=[0,...stops,1],top=[],bottom=[]
    let j=0
    skeleton.forEach(({x,y,nx,ny},i)=>{
      const t=i/200
      while(t>at[j+1])j++
      const u=(t-at[j])/(at[j+1]-at[j])
      const f=j===0?Math.sin(u*PI/2):j===3?1-Math.cos(u*PI/2):(1-Math.cos(u*PI))/2
      const r=(widths[j]+f*(widths[j+1]-widths[j]))/2
      top.push((x+nx*r).toFixed(2)+','+(y+ny*r).toFixed(2))
      bottom.push((x-nx*r).toFixed(2)+','+(y-ny*r).toFixed(2))
    })
    contour.setAttribute('d','M'+top.join('L')+'L'+bottom.reverse().join('L')+'Z')
    tools.forEach(({g,shaft,hit,balls,c},i)=>{
      const r=current[i]/2
      g.setAttribute('aria-valuenow',current[i])
      shaft.setAttribute('d','M0 '+(-r)+'V'+r)
      hit.setAttribute('y',-r-18);hit.setAttribute('height',r*2+36)
      balls.forEach((v,k)=>v.setAttribute('cy',k?r:-r))
      if(i!==selected)return
      const sign=c.y>190?-1:1
      const x=c.x+sign*r*c.nx,y=c.y+sign*r*c.ny
      note.setAttribute('transform','translate('+(x-51)+' '+(y+sign*24)+')')
      cursor.setAttribute('transform','translate('+(x+3)+' '+(y+sign*3)+') scale(1 '+sign+')')
      value.textContent=current[i]+' px'
    })
    if(announce){
      emitting=true
      try{root.dispatchEvent(new CustomEvent('input',{bubbles:true,composed:true,detail:{widths:[...current]}}))}
      finally{emitting=false}
    }
  }
  function seek(t){
    const blend=t<.55?(.5-.5*Math.cos(Math.PI*t/.55)):(.5+.5*Math.cos(Math.PI*(t-.55)/.45))
    current=original.map((v,i)=>limits(v+([93,23,105][i]-v)*blend));selected=t<.72?1:2;draw()
  }
  draw()
  return {seek,play(){api.tween(p.duration,seek)}}
}
