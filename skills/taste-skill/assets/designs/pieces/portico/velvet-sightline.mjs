export const meta={
  id:'velvet-sightline',title:'Velvet sightline',kind:'component',ratio:1.75,
  tags:['theatre','seating','architecture','plan','selection'],
  use:'Select an individual auditorium seat and trace its field of view to the two edges of the proscenium.',
  interaction:'Tap a chair, brush along the rows or use arrow keys to move. Home and End find the aisle ends of a row.',
  defaults:{paper:'#3c0c27',ink:'#ff6991',accent:'#fff7db',font:'"Bodoni Moda", Georgia, serif',rows:11,duration:4800}
}

export function mount(root,p,api){
  api.css(`
    .pit{width:100%;height:100%;display:block;touch-action:pan-y;cursor:pointer;user-select:none;outline:0}
    .pit:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
    .pit *{pointer-events:none}
    .pit text{font-family:var(--font);font-variant-numeric:lining-nums tabular-nums}
  `)
  const {svg}=api,{paper,ink,accent}=p,rad=Math.PI/180
  const scene=svg('svg',{class:'pit',tabindex:'0',role:'application','aria-label':'Auditorium seating, arrow keys move the selected seat'},root)
  const defs=svg('defs',{},scene)
  const plan=svg('g',{},scene)
  const clamp=(n,l,h)=>Math.max(l,Math.min(h,n))
  const rows=clamp(Math.round(p.rows)||11,7,15)
  const P=(r,a)=>[r*Math.sin(a*rad),r*Math.cos(a*rad)]
  const arc=(r,a,b)=>`M${P(r,a)}A${r} ${r} 0 0 ${b>a?0:1} ${P(r,b)}`
  const path=(g,d,fill='none',stroke,width=1,opacity=1)=>svg('path',{d,fill,stroke,'stroke-width':width,opacity},g)
  const key=(g,x,y,size,color,copy)=>svg('text',{x,y,fill:color,'font-size':size,'text-anchor':'middle'},g,copy)
  const chair=svg('g',{id:'vs-chair','stroke-linejoin':'round'},defs)
  path(chair,'M-8 -8Q0 -11 8 -8V3Q0 6 -8 3Z','currentColor')
  path(chair,'M-10 0Q-10 9 -5 9H5Q10 9 10 0L7 3Q0 6 -7 3Z','currentColor',paper,.85)
  path(chair,'M-9 -5V1M9 -5V1','none','currentColor',1.45)
  path(chair,'M-6 7Q0 9 6 7','none',paper,.75,.9)
  const outer=178+(rows-1)*26+28,box=outer+47
  const sectors=[[-68,-24],[-20,20],[24,68]]
  // Treads and side galleries surround three independently curved seating banks.
  for(const a of [-1,1]){
    const side=svg('g',{transform:'scale('+a+' 1)'},plan)
    path(side,`M111 0H${box}V86H${box-25}L${P(box,70)}L${P(148,70)}Z`,'none',ink,1.3,.57)
    for(let i=0;i<4;i++){
      const x=185+i*(box-205)/4,y=21+i*10,r=(box-205)/8-4
      path(side,`M${x-r} 0V${y}a${r} ${r} 0 0 0 ${2*r} 0V0`,'none',ink,1.45,.64)
      path(side,`M${x-r+5} 0V${y}a${r-5} ${r-5} 0 0 0 ${2*r-10} 0V0`,'none',ink,.76,.53)
      for(let j=0;j<4;j++){
        const [u,v]=P(r-13,j*36-54)
        svg('use',{href:'#vs-chair',transform:`translate(${x+u} ${y+v}) rotate(${180-(j*36-54)}) scale(.53)`,color:ink,opacity:.65},side)
      }
    }
    for(const angle of [69.7,73.6]){
      path(side,`M${P(145,angle)}L${P(outer+24,angle)}`,'none',ink,1,.65)
    }
    for(let R=151;R<=outer+20;R+=10)path(side,arc(R,69.7,73.6),'none',ink,.9,.42)
  }
  for(const r of [outer-5,outer,outer+20,outer+24])path(plan,arc(r,-73.6,73.6),'none',ink,r===outer?2:1,.7)
  const light=path(plan,'',accent,null,0,.19)
  const sweep=svg('path',{fill:'none',stroke:accent,'stroke-width':3},plan)
  const audience=svg('g',{},plan)
  const bands=[],seats=[],labels=[]
  const letters='ABCDEFGHJKLMNPQ'
  for(let i=0;i<rows;i++){
    const r=178+i*26+(i>=Math.floor(rows*.54)?28:0)
    const band=[]
    const alpha=.72+.23*Math.cos(i*.32)
    const line=svg('g',{opacity:alpha},audience)
    if(i===Math.floor(rows*.54))for(const rr of [r-14,r-39])path(audience,arc(rr,-68.5,68.5),'none',ink,.96,.58)
    for(const [a,b] of sectors){
      const count=Math.floor((b-a)*rad*r/22)
      for(let j=0;j<count;j++){
        const t=a+(j+.5)*(b-a)/count,[x,y]=P(r,t)
        const node=svg('use',{href:'#vs-chair',transform:`translate(${x} ${y}) rotate(${-t})`,color:ink},line)
        const s={x,y,t,r,node,row:i,col:band.length,index:seats.length}
        seats.push(s);band.push(s)
      }
    }
    labels.push([-1,1].map(sign=>{
      const [x,y]=P(r,76*sign)
      return key(plan,x,y+5,16,ink,letters[i])
    }))
    bands.push(band)
  }
  const beam=path(plan,'','none',accent,1.25,.95)
  const mark=svg('g',{},plan)
  svg('circle',{r:15.5,fill:paper,stroke:accent,'stroke-width':1.4},mark)
  svg('use',{href:'#vs-chair',color:accent},mark)
  const pulse=svg('circle',{r:22,fill:'none',stroke:accent,'stroke-width':1.3,opacity:0},mark)
  // The chosen seat is typeset onto the stage floor itself.
  const stage=svg('g',{},plan)
  for(const r of [152,147,141,136])path(stage,arc(r,-89.9,89.9),'none',ink,1.2,.83)
  path(stage,arc(132,-89.9,89.9)+'Z',ink)
  path(stage,arc(119,-89.9,89.9),'none',paper,1.1,.81)
  for(const a of [-1,1])svg('circle',{cx:a*98,cy:88,r:4.2,fill:accent},stage)
  const title=key(stage,0,72,61,paper,'')
  title.setAttribute('letter-spacing','-2.7')
  let portrait=false,selected=seats[0],drag=null,announced=-1
  function select(s,notify=false,phase=1){
    selected=s
    const {x,y,row,col,index}=s
    mark.setAttribute('transform',`translate(${x} ${y}) rotate(${-s.t})`)
    light.setAttribute('d',`M-98 88H98L${x} ${y}Z`)
    beam.setAttribute('d',`M-98 88L${x} ${y}L98 88`)
    for(let k=0;k<rows;k++)for(const label of labels[k])label.setAttribute('fill',k===row?accent:ink)
    title.textContent=letters[row]+' '+String(col+1).padStart(2,'0')
    const name=`Row ${letters[row]}, seat ${col+1}. Arrow keys change seat.`
    scene.setAttribute('aria-label',name)
    pulse.setAttribute('r',16+28*phase);pulse.setAttribute('opacity',1-phase)
    sweep.setAttribute('d',arc(132+(s.r-130)*phase,-68,68))
    sweep.setAttribute('opacity',.73*(1-phase))
    if(notify&&index!==announced){
      announced=index
      root.dispatchEvent(new CustomEvent('select',{detail:{index,row,col},bubbles:true,composed:true}))
    }
  }
  api.resize((w,h)=>{
    portrait=w/h<1.04
    const span=2*box+16,depth=outer+45
    scene.setAttribute('viewBox',portrait?`0 0 ${depth} ${span}`:`0 0 ${span} ${depth}`)
    plan.setAttribute('transform',portrait?`translate(${depth} ${span/2}) rotate(90)`:`translate(${span/2} 0)`)
    title.setAttribute('transform',portrait?'translate(0 53) rotate(-90) translate(0 -53)':'rotate(0)')
  })
  function choose(s){
    if(!s)return
    api.stop();select(s,true)
    api.tween(630,t=>select(s,false,t))
  }
  function locate(e){
    const m=plan.getScreenCTM()
    if(!m)return selected
    const inv=m.inverse()
    const x=inv.a*e.clientX+inv.c*e.clientY+inv.e,y=inv.b*e.clientX+inv.d*e.clientY+inv.f
    let best=selected,d=Infinity
    for(const seat of seats){
      const dist=(x-seat.x)**2+(y-seat.y)**2
      if(dist<d){best=seat;d=dist}
    }
    return best
  }
  api.on(scene,'pointerdown',e=>{
    if(e.button!==0||drag!==null)return
    api.stop();drag=e.pointerId;scene.setPointerCapture(drag);select(locate(e))
  })
  api.on(scene,'pointermove',e=>{if(e.pointerId===drag)select(locate(e))})
  api.on(scene,'pointerup',e=>{if(e.pointerId===drag){drag=null;choose(locate(e))}})
  api.on(scene,'lostpointercapture',()=>{drag=null})
  api.on(scene,'keydown',e=>{
    const dir=portrait?({ArrowLeft:'ArrowDown',ArrowRight:'ArrowUp',ArrowUp:'ArrowLeft',ArrowDown:'ArrowRight'}[e.key]||e.key):e.key
    if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home','End'].includes(dir))return
    api.stop();e.preventDefault()
    const {col,row,t}=selected
    const band=bands[row]
    if(dir==='ArrowUp'||dir==='ArrowDown'){
      const next=bands[clamp(row+(dir==='ArrowUp'?-1:1),0,rows-1)]
      choose(next.reduce((a,b)=>Math.abs(a.t-t)<Math.abs(b.t-t)?a:b))
    }else{
      const k={Home:0,End:band.length-1,ArrowRight:col+1,ArrowLeft:col-1}[dir]
      choose(band[clamp(k,0,band.length-1)])
    }
  })
  function seatAt(row,q){const b=bands[Math.round(row*(rows-1))];return b[Math.round(q*(b.length-1))]}
  select(seatAt(.68,.68))
  function seek(t){
    const v=.5-.5*Math.cos(t*Math.PI)
    select(seatAt(.18+.7*v,.13+.74*v),false,t===1?1:t*3%1)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
