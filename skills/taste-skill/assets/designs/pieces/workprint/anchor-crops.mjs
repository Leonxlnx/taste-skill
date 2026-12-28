export const meta={
  id:'anchor-crops',title:'Anchor crops',kind:'component',
  tags:['art direction','responsive images','crop','focal point'],
  use:'Keep the same detail in view when delivering a portrait crop and a wide banner.',
  interaction:'Place the crosshair on the source with a click, drag or the arrow keys. Shift moves ten percent. Double-click or press Escape to return to the initial point.',
  ratio:1.55,defaults:{paper:'#162223',ink:'#f0f3ea',accent:'#faf4a4',font:'Space Grotesk, Arial, sans-serif',
    images:['@wild/2'],focusX:32,focusY:26,zoom:1.25,duration:3200}
}

export function mount(root,p,api){
  api.css(`
    .proof{position:absolute;margin:0}
    .image{position:absolute;inset:0;overflow:hidden;background:color-mix(in srgb,var(--ink) 8%,var(--paper))}
    .photo{position:absolute;display:block;max-width:none;user-select:none;pointer-events:none}
    .main{cursor:crosshair;touch-action:none}
    .main:focus-visible{outline-color:var(--accent)}
    .aim{position:absolute;transform:translate(-50%,-50%);width:clamp(24px,8cqmin,66px);height:auto;overflow:visible;
      color:var(--accent);filter:drop-shadow(0 1px 2px #000a);pointer-events:none}
    figcaption{position:absolute;inset:100% 0 auto;line-height:1;font-size:var(--small);padding-top:.62em;font-weight:500;
      letter-spacing:.01em;font-variant-numeric:tabular-nums;white-space:nowrap;display:flex;justify-content:space-between}
    .coords{color:var(--accent)}
  `)
  const clamp=(n,max=1)=>Math.max(0,Math.min(max,n))
  const zoom=Math.max(1,Math.min(4,Number(p.zoom)||1))
  const start=[clamp(+p.focusX/100||0),clamp(+p.focusY/100||0)]
  const views=[0,4/5,16/9].map((aspect,i)=>{
    const box=api.el('figure',{class:'proof'},root)
    const frame=api.el('div',{class:i?'image':'image main'},box)
    const img=api.el('img',{class:'photo',src:p.images?.[0],alt:'',draggable:false},frame)
    const caption=api.el('figcaption',{},box,['','4 × 5','16 × 9'][i])
    return {box,frame,img,caption,aspect}
  })
  const {img,frame,caption}=views[0]
  api.el('span',{},caption,'Focus')
  const coords=api.el('span',{class:'coords'},caption)
  frame.tabIndex=0
  frame.setAttribute('role','group')
  frame.setAttribute('aria-label','Image focal point. Use left and right for X, up and down for Y.')
  const aim=api.svg('svg',{class:'aim',viewBox:'-27 -27 54 54',fill:'none',stroke:'currentColor',
    'stroke-width':1.7,'aria-hidden':true},frame)
  api.svg('circle',{r:16},aim)
  api.svg('path',{d:'M-27 0H-11M11 0H27M0 -27V-11M0 11V27'},aim)
  api.svg('circle',{r:2,fill:'currentColor',stroke:'none'},aim)
  let point=start, W=0,H=0,pointer=null,crops=[]
  function move(x,y){
    point=[clamp(x),clamp(y)]
    const [u,v]=point
    aim.style.left=u*100+'%'
    aim.style.top=v*100+'%'
    coords.textContent=Math.round(100*u)+'%  /  '+Math.round(100*v)+'%'
    // Bounds are fractions of the uncropped source. At an edge, pin the crop instead of showing an empty margin.
    crops=views.map(({img,aspect},i)=>{
      const rel=aspect/views[0].aspect
      const w=i?Math.min(1,rel)/zoom:1,h=i?Math.min(1,1/rel)/zoom:1
      const x=clamp(u-w/2,1-w),y=clamp(v-h/2,1-h)
      Object.assign(img.style,{width:100/w+'%',height:100/h+'%',left:-100*x/w+'%',top:-100*y/h+'%'})
      return {x,y,width:w,height:h}
    }).slice(1)
  }
  function layout(){
    const a=views[0].aspect=img.naturalWidth/img.naturalHeight||1.5
    const unit=Math.min(W,H)
    const font=Math.min(unit*.033,Math.max(11,unit*.024))
    root.style.setProperty('--small',font+'px')
    const gap=unit*.045, cap=font*1.9
    const w=W-gap*2,h=H-gap*2
    const b=views[1].aspect,c=views[2].aspect
    // Compare a vertical strip of proofs with a horizontal one, keeping every frame true to its ratio.
    const side=1/(1/b+1/c),sideHeight=Math.min(h-cap,(w-gap+(cap+gap)*side)/(a+side))
    const stripWidth=Math.max(0,side*(sideHeight-gap-cap))
    const stackWidth=Math.max(0,Math.min(w,(h-gap-2*cap+gap/(b+c))/(1/a+1/(b+c))))
    const rowHeight=Math.max(0,(stackWidth-gap)/(b+c))
    const rowScore=stackWidth**2/a+rowHeight**2*(b+c)
    const columnScore=sideHeight**2*a+stripWidth**2/side
    function put(i,x,y,width){
      Object.assign(views[i].box.style,{left:x+'px',top:y+'px',width:width+'px',height:width/views[i].aspect+'px'})
    }
    if(rowScore>columnScore){
      const x=(W-stackWidth)*.5,y=(H-stackWidth/a-gap-rowHeight-cap*2)*.5
      put(0,x,y,stackWidth)
      put(1,x,y+stackWidth/a+gap+cap,rowHeight*b)
      put(2,x+rowHeight*b+gap,y+stackWidth/a+gap+cap,rowHeight*c)
    }else{
      const x=(W-sideHeight*a-gap-stripWidth)*.5,y=(H-sideHeight-cap)*.5
      put(0,x,y,sideHeight*a)
      put(1,x+sideHeight*a+gap,y,stripWidth)
      put(2,x+sideHeight*a+gap,y+stripWidth/b+gap+cap,stripWidth)
    }
    move(...point)
  }
  function emit(){
    root.dispatchEvent(new CustomEvent('select',{detail:{index:0,focus:[...point],crops},bubbles:true,composed:true}))
  }
  api.resize((w,h)=>{W=w;H=h;layout()})
  api.on(img,'load',layout)
  function place(e){
    const r=frame.getBoundingClientRect()
    move((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
  }
  api.on(frame,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    frame.setPointerCapture(e.pointerId)
    pointer={id:e.pointerId,point}
    place(e)
  })
  api.on(frame,'pointermove',e=>{if(pointer?.id===e.pointerId)place(e)})
  api.on(frame,'pointerup',e=>{if(pointer?.id===e.pointerId){place(e);pointer=null;emit()}})
  api.on(frame,'pointercancel',e=>{if(pointer?.id===e.pointerId){move(...pointer.point);pointer=null}})
  function reset(){api.stop();move(...start);emit()}
  api.on(frame,'dblclick',reset)
  api.on(frame,'keydown',e=>{
    if(e.key==='Escape')return reset()
    const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
    if(!delta)return
    api.stop();e.preventDefault()
    move(...point.map((v,i)=>v+delta[i]*(e.shiftKey ? .1 : .01)))
    emit()
  })
  function seek(t){
    const stops=[start,[.26,.33],[.77,.68],[.57,.29]]
    const i=Math.min(2,Math.floor(t*3)),u=(1-Math.cos(Math.PI*(t*3-i)))/2
    move(...stops[i].map((v,j)=>v+(stops[i+1][j]-v)*u))
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
