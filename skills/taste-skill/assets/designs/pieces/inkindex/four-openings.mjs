export const meta={
  id:'four-openings',title:'Four openings',kind:'component',ratio:1.55,
  tags:['interiors','mosaic','architecture','navigation','typography'],
  use:'Move the junction of an interior photograph index to give one view more space.',
  interaction:'Pull an image wider or taller, then release to open the largest space. Tap a title or move between views with the arrow keys.',
  defaults:{paper:'#162121',ink:'#fffdf8',accent:'#f2ffb6',font:'"Instrument Serif",Georgia,serif',
    rooms:['Library','Stair','Passage','Salon'],images:['@rooms/2','@rooms/3','@rooms/7','@rooms/0'],duration:3200}
}
export function mount(root,p,api){
  const words=(Array.isArray(p.rooms)&&p.rooms.length?p.rooms:meta.defaults.rooms).map(String)
  const n=words.length,start=Math.min(1,n-1),cols=Math.ceil(Math.sqrt(n)),rows=Math.ceil(n/cols)
  const count=r=>Math.min(cols,n-r*cols)
  const cell=i=>[i%cols,Math.floor(i/cols)]
  const aim=i=>{
    const [c,r]=cell(i)
    return [count(r)>1?c/(count(r)-1):.5,rows>1?r/(rows-1):.5]
  }
  let w=1,h=1,pos=aim(start),active=start,drag=null,closest=start
  api.css(`
    .openings{position:absolute;inset:0;overflow:hidden;user-select:none;touch-action:pan-y pinch-zoom}
    .room{position:absolute;left:0;top:0;padding:0;border:0;cursor:grab;overflow:hidden;background:var(--paper);color:var(--ink);text-align:left}
    .room:active{cursor:grabbing}
    .room:focus-visible{outline:2px solid var(--accent);outline-offset:-6px;z-index:2}
    .room img,.room:before,.room:after{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .room img{object-fit:cover}
    .room:before,.room:after{content:"";z-index:1}
    .room:before{background:linear-gradient(180deg,transparent 37%,color-mix(in srgb,var(--paper) 77%,transparent))}
    .room:after{background:var(--paper);opacity:var(--shade)}
    .room span{position:absolute;left:6.5%;bottom:6%;line-height:1.06;font-weight:400;letter-spacing:-.043em;white-space:nowrap;pointer-events:none;z-index:2;transform-origin:left bottom}
    .joint{position:absolute;top:0;left:0;cursor:move;width:clamp(38px,9cqmin,80px);height:clamp(38px,9cqmin,80px);touch-action:none;transform:translate(-50%,-50%);z-index:4;color:var(--accent)}
    .joint svg{display:block;width:100%;height:100%;filter:drop-shadow(0 1px 3px #0006);pointer-events:none}
  `)
  const stage=api.el('div',{class:'openings',role:'group','aria-label':'Interiors'},root)
  const room=words.map((word,i)=>{
    const b=api.el('button',{class:'room',type:'button','aria-label':word||'Room '+(i+1)},stage)
    const photo=api.el('img',{src:p.images?.[i%p.images?.length],alt:'',draggable:false},b)
    const name=api.el('span',{},b,word)
    name.style.fontSize='100px'
    const [col,row]=cell(i)
    api.on(b,'keydown',e=>{
      const down=Math.min(rows-1,row+1),up=Math.max(0,row-1)
      const j=({ArrowLeft:row*cols+Math.max(0,col-1),ArrowRight:row*cols+Math.min(count(row)-1,col+1),
        ArrowUp:up*cols+Math.min(count(up)-1,col),ArrowDown:down*cols+Math.min(count(down)-1,col),Home:0,End:n-1})[e.key]
      if(Number.isInteger(j)){e.preventDefault();room[j].b.focus({preventScroll:true});choose(j)}
    })
    api.on(b,'click',e=>{if(e.detail===0)choose(i)})
    api.on(b,'pointerdown',e=>begin(e,i))
    return {b,photo,name,em:1}
  })
  let joint
  if(n===4){
    joint=api.el('div',{class:'joint','aria-hidden':true},stage)
    const icon=api.svg('svg',{viewBox:'0 0 64 64'},joint)
    api.svg('path',{d:'M32 6V58 M6 32H58 M23 15L32 6 41 15 M23 49L32 58 41 49 M15 23L6 32 15 41 M49 23L58 32 49 41',stroke:'currentColor','stroke-width':3,fill:'none'},icon)
    api.on(joint,'pointerdown',e=>begin(e,-1))
  }
  function spans(count,f){
    const v=f*(count-1),weights=Array.from({length:count},(_,i)=>Math.max(0,1-Math.abs(i-v)))
    return weights.map(q=>(1+1.23*q)/(count+1.23))
  }
  function draw(point){
    pos=point
    const heights=spans(rows,point[1])
    const gutter=Math.min(w,h)*.006
    let y=0,biggest=0
    heights.forEach((v,r)=>{
      let x=0
      const widths=spans(count(r),point[0])
      widths.forEach((u,c)=>{
        const i=r*cols+c,{b,photo,name,em}=room[i]
        const width=Math.max(1,w*u-gutter),height=Math.max(1,h*v-gutter)
        const weight=u*v
        if(weight>biggest){biggest=weight;closest=i}
        Object.assign(b.style,{width:width+'px',height:height+'px',transform:'translate('+(x+gutter*.5)+'px,'+(y+gutter*.5)+'px)'})
        const energy=Math.min(1,Math.max(0,(weight*n-.41)/1.44))
        b.style.setProperty('--shade',.37*(1-energy))
        name.style.color='color-mix(in srgb,var(--accent) '+100*energy+'%,var(--ink))'
        const font=Math.min(width*.85/em,height*.41)
        name.style.fontSize=font+'px'
        photo.style.objectPosition=(50+(point[0]-.5)*18)+'% '+(50+(point[1]-.5)*14)+'%'
        x+=w*u
        if(joint&&c===0&&r===0){joint.style.left=x+'px';joint.style.top=h*v+'px'}
      })
      y+=h*v
    })
  }
  function layout(width,height){
    w=Math.max(1,width);h=Math.max(1,height)
    room.forEach(({name})=>{name.style.fontSize='100px'})
    room.forEach(a=>{a.em=Math.max(.2,a.name.offsetWidth/100)})
    draw(pos)
  }
  function mark(i){
    active=i;room.forEach(({b},j)=>b.setAttribute('aria-pressed',String(i===j)))
  }
  function choose(index,signal=true){
    mark(index)
    const a=pos,b=aim(index)
    api.tween(Math.min(780,p.duration*.24),t=>{
      const k=1-(1-t)**4
      draw(a.map((x,j)=>x+(b[j]-x)*k))
    })
    if(signal)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function begin(e,i){
    if(!e.isPrimary||e.button)return
    api.stop()
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:pos,i,moved:false,rect:stage.getBoundingClientRect()}
    stage.setPointerCapture(e.pointerId)
  }
  api.on(stage,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.moved&&Math.hypot(dx,dy)<4)return
    drag.moved=true
    const clamp=v=>Math.min(1,Math.max(0,v))
    draw([clamp(drag.a[0]-dx*2.626/(drag.rect.width||1)),clamp(drag.a[1]-dy*2.626/(drag.rect.height||1))])
  })
  api.on(stage,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    const index=drag.moved?closest:drag.i<0?(active+1)%n:drag.i
    drag=null;choose(index)
  })
  api.on(stage,'lostpointercapture',e=>{if(drag?.id===e.pointerId){drag=null;choose(active,false)}})
  mark(start);api.resize(layout)
  root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)layout(root.clientWidth,root.clientHeight)})
  function seek(t){
    const order=[start,0,Math.min(n-1,2),n-1],s=t*3,k=Math.min(2,Math.floor(s))
    const f=Math.max(0,Math.min(1,(s-k-.08)*1.25)),u=f*f*(3-2*f)
    const a=aim(order[k]),b=aim(order[k+1])
    draw(a.map((x,j)=>x+(b[j]-x)*u));mark(closest)
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
