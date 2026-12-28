export const meta={
  id:'lithic-samples',title:'Lithic samples',kind:'component',ratio:1.35,
  tags:['material','samples','isometric','specification'],
  use:'Examine a palette of material samples by lifting the top slab away from the others.',
  interaction:'Pull a sample to the left, tap an exposed edge, or use the arrow keys to reshuffle the stack.',
  defaults:{paper:'#d1c6be',ink:'#251b17',accent:'#fff9f3',images:['@material/6','@material/8','@material/3','@material/2','@material/9','@material/1'],duration:1540}
}
export function mount(root,p,api){
  const files=p.images.filter(Boolean),n=files.length,mod=q=>(q%n+n)%n
  api.css(`
    .samples{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y pinch-zoom;
      background:linear-gradient(131deg,#fff3,transparent 58%,#41291613)}
    .samples:active{cursor:grabbing}.samples:focus-visible{outline-offset:-5px}
    .tile,.shade,.surface,.cut-face,.floor-shadow{position:absolute;top:0;left:0;transform-origin:0 0}
    .tile{width:0;height:0}
    .surface,.cut-face{overflow:hidden;background:var(--ink)}
    .samples img{position:absolute;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .cut-face img{height:620%;bottom:0}
    .cut-face:after,.surface:after{content:'';position:absolute;inset:0;pointer-events:none}
    .cut-face:after{background:#1b14136b;box-shadow:inset 0 .11cqmin #fff6,inset 0 -.16cqmin #0003}
    .right:after{background:#120c0996}
    .surface:after{background:linear-gradient(135deg,#fff1,transparent 45%,#1d10090f);box-shadow:inset 0 0 0 .1cqmin color-mix(in srgb,var(--accent),transparent 52%)}
    .shade,.floor-shadow{pointer-events:none;background:var(--ink)}
    .shade{filter:blur(1.05cqmin);opacity:.48}
    .floor-shadow{filter:blur(2.2cqmin);opacity:.35}
  `)
  const stage=api.el('div',{class:'samples',role:'slider',tabindex:'0','aria-label':'Material palette',
    'aria-valuemin':1,'aria-valuemax':Math.max(n,1),'aria-valuenow':1},root)
  const ground=api.el('div',{class:'floor-shadow'},stage)
  const depth=Math.min(4,n)
  const tiles=Array.from({length:depth+1},(_,j)=>{
    const tile=api.el('div',{class:'tile'},stage)
    tile.style.zIndex=String(10-j)
    const shade=api.el('div',{class:'shade'},tile)
    const surfaces=['cut-face','cut-face right','surface'].map(className=>{
      const face=api.el('div',{class:className,'data-slot':j},tile)
      const image=api.el('img',{alt:'',draggable:false},face)
      return {face,image}
    })
    return {tile,shade,surfaces}
  })
  let w=1,h=1,pos=0,selected=0,grip=null
  function pose(q){
    pos=q
    if(!n)return
    const base=Math.floor(q),t=q-base
    const side=Math.min(w*.372,h*(depth===1?.696:.47))
    const tall=side*.105,spacing=side*.231
    const halfStack=(depth-1)*.5
    const y0=h*.5-side*.498-halfStack*spacing-tall*.5
    const x0=w*.5-side*.15*halfStack
    const place=(layer,a,b,c,d,x,y,l,k)=>{
      Object.assign(layer.style,{width:l+'px',height:k+'px',transform:`matrix(${a},${b},${c},${d},${x},${y})`})
    }
    place(ground,.884,.425,-.807,.528,x0+side*.155*(depth-1)+.09*side,
      y0+(depth-1)*spacing+tall+.025*side,side*1.04,side*1.04)
    tiles.forEach((v,j)=>{
      const r=j-t,fly=Math.max(0,-r),d=Math.max(0,r),index=mod(base+j)
      const dx=x0+side*(.15*d-1.83*fly)
      const dy=y0+spacing*d-side*(.48*Math.sin(Math.PI*fly)+.22*fly)
      const lift=.22*Math.sin(Math.PI*fly)
      const a=.884-lift,b=.425+.075*lift,c=-.807-.27*lift,e=.528-lift
      const {surfaces,tile,shade}=v
      tile.style.transform=`translate(${dx}px,${dy}px)`
      tile.style.opacity=Math.max(0,Math.min(1,4*(1-fly),2*(depth-d)))
      tile.style.visibility=tile.style.opacity==='0'?'hidden':'visible'
      if(v.index!==index){v.index=index;for(const f of surfaces)f.image.src=files[index]}
      const [left,right,top]=surfaces.map(f=>f.face)
      place(left,a,b,0,1,c*side,e*side-.4,side,tall+1)
      place(right,-c,-e,0,1,(a+c)*side,(b+e)*side-.4,side,tall+1)
      place(top,a,b,c,e,0,0,side,side)
      place(shade,a,b,c,e,.047*side,spacing*.89,side,side)
      shade.style.opacity=Math.max(0,Math.min(.5,(depth-1-d)*.5))*(1-fly)
    })
  }
  api.resize((a,b)=>{w=a;h=b;pose(pos)})
  function commit(q){
    const index=mod(q)
    if(index===selected)return
    selected=index;stage.setAttribute('aria-valuenow',index+1)
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function lift(goal,ms){
    if(n<2)return
    const start=pos
    api.tween(ms,t=>{
      pose(start+(goal-start)*(1-Math.pow(1-t,4)*(1+4*t)))
      if(t===1)commit(goal)
    })
  }
  api.on(stage,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||n<2)return
    api.stop()
    grip={id:e.pointerId,x:e.clientX,y:e.clientY,slot:Number(e.target.dataset.slot)||1,at:pos,
      extent:Math.max(1,Math.min(w*.55,h*.61))}
    stage.setPointerCapture(e.pointerId)
  })
  const delta=(e,g)=>(g.x-e.clientX+(e.pointerType==='mouse'?.55*(g.y-e.clientY):0))/g.extent
  api.on(stage,'pointermove',e=>{
    if(grip?.id===e.pointerId&&!api.reduced)pose(grip.at+delta(e,grip))
  })
  function end(e){
    if(grip?.id!==e.pointerId)return
    const g=grip;grip=null
    const d=delta(e,g)
    const goal=e.type!=='pointerup'?Math.round(pos):Math.abs(d*g.extent)<5?Math.floor(g.at)+g.slot:
      Math.round(g.at+d+.215*Math.sign(d))
    lift(goal,p.duration*(.38+.2*Math.min(3,Math.abs(goal-pos))))
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(stage,name,end)
  api.on(stage,'keydown',e=>{
    const change={ArrowRight:1,ArrowUp:1,Enter:1,' ':1,ArrowLeft:-1,ArrowDown:-1,
      Home:-mod(Math.round(pos)),End:n-1-mod(Math.round(pos))}[e.key]
    if(typeof change!=='number'||n<2)return
    e.preventDefault();grip=null
    lift(Math.round(pos)+change,p.duration*.7)
  })
  return {seek(t){grip=null;if(n>1){pose(t*t*(3-2*t));if(t===0||t===1)commit(t)}},
    play(){grip=null;lift(Math.round(pos)+1,p.duration)}}
}
