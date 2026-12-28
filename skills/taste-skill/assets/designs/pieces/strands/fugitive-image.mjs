export const meta={
  id:'fugitive-image',title:'Fugitive image',kind:'component',ratio:1.55,
  tags:['cursor','pointer','trail','hover','multiple exposure','portrait','photography'],
  use:'Pull successive exposures out of a single portrait and leave the last movement on the film.',
  interaction:'Trace a path with the pointer, a finger or the arrows. Press and hold to bring the exposures into register. Space toggles registration. Home restores the original path.',
  defaults:{paper:'#f3ede4',ink:'#092832',accent:'#f23432',images:['@fashion/4'],spread:1,duration:4500}
}

export function mount(root,p,api){
  api.css(`
    .negative{position:absolute;inset:0;cursor:crosshair;touch-action:pan-y;user-select:none}
    .negative:focus-visible{outline-offset:-5px}
    .print{position:absolute;left:0;top:0;pointer-events:none;mix-blend-mode:multiply;
      mask-image:radial-gradient(ellipse 50% 63% at 50% 49%,black 45%,#000b 68%,transparent 100%)}
    .print img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 31%;
      filter:grayscale(1) contrast(1.48) brightness(1.08);mix-blend-mode:screen}
    .print:last-child img{filter:grayscale(1) contrast(1.15)}
  `)
  const sheet=api.el('div',{class:'negative',tabindex:0,role:'group','aria-label':meta.interaction},root)
  const {min,max,sin,cos,hypot}=Math
  const spread=max(.15,min(2,Number(p.spread)||1)), steps=[1,.79,.57,.37,.22,.102,0]
  const films=steps.map((d,i)=>{
    const panel=api.el('div',{class:'print','aria-hidden':true},sheet)
    panel.style.background=[0,1,3,5].includes(i)?'var(--accent)':'var(--ink)'
    if(p.images[0])api.el('img',{src:p.images[0],alt:'',draggable:false},panel)
    return panel
  })
  let w,h,radius,span,history=[],closed=false,amount=0,t=0,live=false,drawing=false,frame,contact
  function pose(a){
    const tall=h>w*1.1
    const l=.5+.298*cos(a), c=.51+.096*sin(a*2-.55)
    return tall?{x:c,y:l}:{x:l,y:c}
  }
  function render(){
    const lead=history[0]
    films.forEach((f,i)=>{
      const d=steps[i], dist=span*d
      let length=0, a=lead, point=lead
      for(let j=1;j<history.length;j++){
        const b=history[j], gap=hypot(w*(b.x-a.x),h*(b.y-a.y))
        if(length+gap>=dist){
          const k=(dist-length)/(gap||1)
          point={x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k};break
        }
        length+=gap;point=b;a=b
      }
      const dx=(point.x-lead.x)*(1-amount), dy=(point.y-lead.y)*(1-amount)
      const x=w*(lead.x+dx), y=h*(lead.y+dy), zoom=1-d*(1-amount)*.285
      f.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-44%) rotate('+(dx*10-dy*12)+'deg) scale('+zoom+')'
      f.style.opacity=i===6?1:[.55,.37,.32,.54,.52,.73][i]*(1-amount)
    })
  }
  function seek(q){
    frame?.();frame=null;live=false;closed=false;amount=0;t=q
    const u=q*Math.PI*2+.23
    history=Array.from({length:100},(_,j)=>pose(u-j*.036))
    render()
  }
  function expose(align){
    api.stop();live=true;closed=align
    const start=amount, end=align?1:0
    api.tween(440,s=>{amount=start+(end-start)*(1-(1-s)**3);render()})
  }
  function imprint(x,y){
    live=true
    x=min(.93,max(.07,x));y=min(.93,max(.07,y))
    const b=history[0]
    if(hypot(w*(b.x-x),h*(b.y-y))<.003*radius)return
    history.unshift({x,y})
    if(history.length>450)history.pop()
    if(api.reduced)render()
    else if(!frame)frame=api.frame(()=>{frame();frame=null;render()})
  }
  function trace(e){
    if(!live)api.stop()
    if(contact&&hypot(e.clientX-contact.clientX,e.clientY-contact.clientY)>7){
      contact=null;drawing=false;expose(false)
    }
    const box=sheet.getBoundingClientRect()
    imprint((e.clientX-box.left)/(box.width||1),(e.clientY-box.top)/(box.height||1))
  }
  api.on(sheet,'pointermove',trace)
  api.on(sheet,'pointerdown',e=>{
    trace(e);drawing=true;contact=e.pointerType==='touch'?e:null
    sheet.setPointerCapture?.(e.pointerId);expose(true)
  })
  function release(){contact=null;if(drawing){drawing=false;expose(false)}}
  api.on(sheet,'pointerup',release)
  api.on(sheet,'pointercancel',release)
  api.on(sheet,'lostpointercapture',release)
  api.on(sheet,'keydown',e=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(d){
      if(!live)api.stop()
      imprint(history[0].x+.075*d[0],history[0].y+.075*d[1])
    }else if(e.key===' '||e.key==='Enter'){if(!e.repeat)expose(!closed)}
    else if(e.key==='Home'){api.stop();seek(0)}
    else return
    e.preventDefault()
  })
  api.resize((W,H)=>{
    w=max(1,W);h=max(1,H);radius=min(w,h);span=max(w,h)*.565*spread
    for(const f of films){
      f.style.width=radius*.89+'px';f.style.height=radius*1.32+'px'
    }
    live?render():seek(t)
  })
  return {seek,play(){api.tween(p.duration,seek)}}
}
