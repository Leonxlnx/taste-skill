export const meta={
  id:'held-gaze',title:'Held gaze',kind:'component',ratio:1.55,
  tags:['match cut','eyeline','wildlife','triptych','cinema'],
  use:'Line up a point of attention across three shots. Each anchor gives the horizontal and vertical position and the width of the detail in its source.',
  interaction:'Pull sideways to track all three eyes together. Tap an eye to take it full frame, and again to rejoin the three. Left and right track. Up and down select. Enter takes the shot.',
  defaults:{paper:'#0b0c0b',ink:'#fefcea',images:['@wild/0','@wild/1','@wild/8'],
    anchors:[[.33,.27,.078],[.602,.519,.071],[.65,.534,.105]],duration:4350}
}
export function mount(root,p,api){
  api.css(`
    .take{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y;user-select:none;overflow:hidden}
    .take:focus-visible{outline:2px solid var(--ink);outline-offset:-3px}
    .still{position:absolute;inset:auto 0;overflow:hidden;pointer-events:none}
    .still img{position:absolute;max-width:none;transform-origin:0 0}
    .mark{position:absolute;top:0;width:1px;background:var(--ink);height:2.8cqmin;pointer-events:none}
    .mark:last-child{top:auto;bottom:0}
  `)
  const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n))
  const take=api.el('div',{class:'take',role:'group',tabindex:'0','aria-label':'Three camera views. Up and down choose an eye. Left and right move it. Enter expands.'},root)
  let W=1,H=1,target=.52,weight=[0,1,0],solo=0,chosen=1
  const views=[0,1,2].map(i=>{
    const slot=api.el('div',{class:'still'},take)
    const img=api.el('img',{alt:'',draggable:'false'},slot)
    api.on(img,'load',()=>{
      // The alternate crops in the release set have different pupil locations.
      // An explicitly edited anchor always wins.
      const [w,h,dx,dy,r]=[[1120,747,.444,.312,.063],[1190,850,.528,.494,.075],[1200,800,.637,.485,.081]][i]
      const calibrated=meta.defaults.anchors[i].every((v,k)=>p.anchors?.[i]?.[k]===v)
      if(calibrated&&img.naturalWidth===w&&img.naturalHeight===h)Object.assign(views[i],{x:dx,y:dy,size:r})
      render()
    })
    if(p.images?.length)img.src=p.images[i%p.images.length]
    const [x,y,size]=p.anchors?.[i]||[.5,.5,.1]
    return {slot,img,x:clamp(+x||.5,.03,.97),y:clamp(+y||.5,.03,.97),size:clamp(+size||.1,.02,.4),start:0}
  })
  const pin=[0,1].map(()=>api.el('i',{class:'mark','aria-hidden':'true'},take))
  function render(){
    let top=0
    const base=(1-solo)*.245
    views.forEach((v,i)=>{
      const h=(base+weight[i]*(1-3*base))*H
      v.start=top
      v.slot.style.top=Math.floor(top)+'px'
      v.slot.style.height=Math.max(0,Math.ceil(h)-Math.min(1,h*.04))+'px'
      top+=h
      const ratio=v.img.naturalWidth/(v.img.naturalHeight||1)
      if(!ratio||h<=0)return
      const match=Math.min(W*.25,H*.142)/v.size
      // The four inequalities keep all edges covered at every combination of zoom and pan.
      const width=Math.max(match*(.9+.18*weight[i]),W*target/v.x,W*(1-target)/(1-v.x),
        h*ratio*.5/v.y,h*ratio*.5/(1-v.y))
      v.img.style.width=Math.ceil(width)+'px'
      v.img.style.height=Math.ceil(width/ratio)+'px'
      v.img.style.transform='translate3d('+(target*W-width*v.x)+'px,'+(h*.5-width/ratio*v.y)+'px,0)'
    })
    for(const node of pin)node.style.left=target*100+'%'
  }
  function select(index){
    if(index===chosen)return
    chosen=index
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function expand(i,level){
    const from=[...weight],start=solo
    select(i)
    api.tween(590,t=>{
      const u=.5-.5*Math.cos(t*Math.PI)
      weight=from.map((v,k)=>v+u*(+(i===k)-v))
      solo=start+(level-start)*u
      render()
    })
  }
  function seek(t){
    const q=t*2,i=Math.min(1,Math.floor(q))
    const f=clamp((q-i-.58)/.37),blend=f*f*(3-2*f)
    target=.49-.16*Math.cos(t*Math.PI*2+.6)
    weight=views.map((v,k)=>k===i?1-blend:k===i+1?blend:0)
    solo=.68*Math.sin(Math.PI*q)**4
    select(blend<.5?i:i+1)
    render()
  }
  let drag
  api.on(take,'pointerdown',e=>{
    if(e.button!==0||drag)return
    api.stop()
    const r=take.getBoundingClientRect()
    const y=(e.clientY-r.top)*H/r.height
    const i=y<views[1].start?0:y<views[2].start?1:2
    drag={id:e.pointerId,x:e.clientX,origin:target,w:r.width,i,moved:false}
    take.setPointerCapture(e.pointerId)
  })
  api.on(take,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const d=e.clientX-drag.x
    if(Math.abs(d)<3&&!drag.moved)return
    drag.moved=true
    target=clamp(drag.origin+d/drag.w,.18,.82)
    render()
  })
  api.on(take,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    if(!drag.moved)expand(drag.i,solo>.5?0:1)
    drag=null
  })
  api.on(take,'lostpointercapture',e=>{if(e.pointerId===drag?.id)drag=null})
  api.on(take,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','Escape'].includes(e.key))return
    api.stop();e.preventDefault()
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      target=clamp(target+(e.key==='ArrowRight' ? .04 : -.04),.18,.82)
      render()
    }else if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      expand((chosen+(e.key==='ArrowDown'?1:2))%3,solo>.5?1:0)
    }else expand(chosen,e.key==='Escape'||solo>.5?0:1)
  })
  api.resize((w,h)=>{W=w;H=h;render()})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
