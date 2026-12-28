export const meta={
  id:'petal-fillet',title:'Petal fillet',kind:'component',ratio:1.28,
  tags:['corner tool','fillet','vector drawing','geometry'],
  use:'Round the tips and recesses of an eight-point seal independently. The tangent circles show the actual corner radii.',
  interaction:'Pull a corner centre toward or away from its vertex. Tab switches between tips and recesses. Arrows adjust the radius.',
  defaults:{paper:'#5222aa',ink:'#ffb8d3',accent:'#fff572',font:'Space Mono, monospace',tip:15,recess:25,duration:3500}
}
export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;outline:none;user-select:none}.family{outline:none}.handle{touch-action:none;cursor:grab}.handle:active{cursor:grabbing}.family:focus-visible .spot{stroke-width:4}.handle:hover .spot{fill:var(--accent)}svg:active .pointer{display:none}')
  const svg=api.svg('svg',{viewBox:'0 0 560 450',role:'group','aria-label':'Corner radius tool'},root)
  const field=api.svg('g',{transform:'translate(267 225)'},svg)
  const paper='var(--paper)',ink='var(--ink)',acid='var(--accent)'
  const path=(g,d,fill,stroke='none',w=1)=>api.svg('path',{d,fill,stroke,'stroke-width':w},g)
  const normalize=([x,y])=>{const l=Math.hypot(x,y);return [x/l,y/l]}
  const add=([x,y],[dx,dy],v=1)=>[x+dx*v,y+dy*v]
  const points=Array.from({length:16},(_,i)=>{
    const a=i*Math.PI/8,r=i%2?108:206
    return [r*Math.sin(a),-r*Math.cos(a)]
  })
  const corners=points.map((v,i)=>{
    const a=normalize(add(points[(i+15)%16],v,-1)),b=normalize(add(points[(i+1)%16],v,-1))
    const n=normalize(add(a,b)),cos=n[0]*a[0]+n[1]*a[1],sin=Math.sqrt(1-cos*cos)
    return {v,a,b,n,cos,sin,group:i%2}
  })
  const ghost=path(field,'M'+points.join('L')+'Z','none',acid,1.35)
  ghost.setAttribute('stroke-dasharray','4 5');ghost.setAttribute('opacity',.8)
  const seal=path(field,'',ink)
  seal.setAttribute('fill-rule','evenodd')
  const tangents=path(field,'','none',paper,1.3)
  const limits=[20,43],names=['Tip radius','Recess radius']
  let selected=2,drag=null
  const clamp=(j,v)=>Math.max(1,Math.min(limits[j],Math.round(v)))
  const original=[clamp(0,Number(p.tip)||1),clamp(1,Number(p.recess)||1)]
  let radii=original.slice()
  const families=limits.map((maximum,i)=>api.svg('g',{class:'family',tabindex:0,role:'slider','aria-label':names[i],'aria-valuemin':1,'aria-valuemax':maximum},field))
  const handles=corners.map(({group},i)=>{
    const g=api.svg('g',{class:'handle'},families[group])
    const ring=api.svg('circle',{fill:'none',stroke:group?acid:paper,'stroke-width':1.4,'stroke-dasharray':'3 2'},g)
    const dot=api.svg('circle',{class:'spot',r:4.7,fill:group?paper:ink,stroke:group?acid:paper,'stroke-width':2},g)
    api.svg('circle',{r:20,fill:'transparent'},g)
    api.on(g,'pointerdown',e=>{
      if(drag||e.button!==0)return
      api.stop();drag={id:e.pointerId};g.setPointerCapture(e.pointerId)
      selected=i;families[group].focus({preventScroll:true});render()
    })
    api.on(g,'pointermove',e=>{
      if(e.pointerId!==drag?.id)return
      const pt=svg.createSVGPoint()
      pt.x=e.clientX;pt.y=e.clientY
      const m=pt.matrixTransform(field.getScreenCTM().inverse())
      const {v,n,sin}=corners[i]
      radii[group]=clamp(group,((m.x-v[0])*n[0]+(m.y-v[1])*n[1])*sin)
      render()
    })
    api.on(g,'lostpointercapture',()=>{drag=null})
    return {g,ring,dot}
  })
  const note=api.svg('g',{'pointer-events':'none'},field)
  const leader=path(note,'','none',acid,1.6)
  const tag=api.svg('g',{},note)
  api.svg('rect',{x:-36,y:-15,width:72,height:30,rx:3,fill:acid},tag)
  const label=api.svg('text',{y:5.7,'font-size':16,'font-weight':700,'text-anchor':'middle',fill:paper},tag)
  const pointer=api.svg('g',{class:'pointer'},note)
  const arrow=path(pointer,'M0 0 3 28 10 21 16 34 22 31 16 18 26 18Z','#171027','#fff',2.4)
  arrow.setAttribute('stroke-linejoin','round')
  let lastTip,lastRecess,lastHandle,emitting=false
  function render(){
    const changed=lastTip!==radii[0]||lastRecess!==radii[1]
    if(!changed&&lastHandle===selected)return
    const announce=changed&&lastHandle!==undefined&&!emitting
    lastTip=radii[0];lastRecess=radii[1];lastHandle=selected
    let d='',lines=''
    corners.forEach(({v,a,b,n,cos,sin,group},i)=>{
      const r=radii[group],center=add(v,n,r/sin)
      const before=add(v,a,r*cos/sin),after=add(v,b,r*cos/sin)
      d+=(i?'L':'M')+before+'A'+r+' '+r+' 0 0 '+(group?0:1)+' '+after
      const {g,dot,ring}=handles[i]
      g.setAttribute('transform','translate('+center.join(' ')+')')
      dot.setAttribute('r',selected===i?6:4)
      ring.setAttribute('r',r);ring.setAttribute('opacity',selected===i?1:0)
      if(i!==selected)return
      lines='M'+before+'L'+center+'L'+after
      const sign=v[0]<-1?-1:1
      const tx=sign*Math.min(197,Math.abs(center[0])+90),ty=Math.max(-194,Math.min(190,center[1]-35))
      const conn=add(center,n,-r)
      leader.setAttribute('d','M'+conn+'L'+[tx-30*sign,ty])
      tag.setAttribute('transform','translate('+tx+' '+ty+')')
      label.textContent='R '+r
      pointer.setAttribute('transform','translate('+(center[0]+3)+' '+(center[1]+(center[1]>176?-4:4))+') scale(1 '+(center[1]>176?-1:1)+')')
    })
    seal.setAttribute('d',d+'ZM-44 0A44 44 0 1 0 44 0A44 44 0 1 0 -44 0Z')
    tangents.setAttribute('stroke',selected%2?acid:paper)
    tangents.setAttribute('d',lines)
    families.forEach((g,i)=>g.setAttribute('aria-valuenow',radii[i]))
    if(announce){
      emitting=true
      try{root.dispatchEvent(new CustomEvent('input',{bubbles:true,composed:true,detail:{tip:radii[0],recess:radii[1]}}))}
      finally{emitting=false}
    }
  }
  families.forEach((g,i)=>{
    api.on(g,'focus',()=>{if(selected%2!==i)selected=i?3:2;render()})
    api.on(g,'keydown',e=>{
      const d={ArrowLeft:-1,ArrowRight:1,ArrowDown:-1,ArrowUp:1}[e.key]
      if(!d&&!['Home','End'].includes(e.key))return
      e.preventDefault();api.stop()
      radii[i]=clamp(i,d?radii[i]+d*(e.shiftKey?5:1):e.key==='Home'?1:limits[i])
      render()
    })
  })
  function seek(t){
    const u=.5-.5*Math.cos(t*Math.PI*2)
    selected=t<.5?2:3
    radii=[clamp(0,original[0]+(2-original[0])*u),clamp(1,original[1]+(43-original[1])*u)]
    render()
  }
  render()
  return {seek,play(){api.tween(p.duration,seek)}}
}
