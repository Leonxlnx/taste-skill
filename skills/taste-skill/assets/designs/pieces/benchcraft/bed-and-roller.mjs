export const meta = {
  "id": "bed-and-roller",
  "title": "Bed and roller",
  "kind": "component",
  "tags": [
    "printing press",
    "poster",
    "perspective",
    "printmaking"
  ],
  "use": "Feed three type proofs through a Heidelberg press.",
  "interaction": "Pull along the sheet or tap the press for the next proof. The arrows feed it in either direction.",
  "ratio": 1.42,
  "defaults": {
    "paper": "#f9f8f2",
    "ink": "#211e1a",
    "accent": "#f55414",
    "font": "Anton, Impact, sans-serif",
    "words": [
      "INK",
      "TYPE",
      "PRESS"
    ],
    "images": [
      "@assembly/2"
    ],
    "duration": 3100
  }
}

export function mount(root,p,api){
  api.css(`
    .press{position:absolute;inset:0;width:100%;height:100%;border:0;padding:0;cursor:grab;background:var(--ink);touch-action:pan-y;overflow:hidden;user-select:none;isolation:isolate}
    .press:focus-visible{outline:2px solid var(--paper);outline-offset:-4px}
    .press:active{cursor:grabbing}
    .machine{position:absolute;inset:0 auto auto 0;width:565px;height:377px;transform-origin:0 0;pointer-events:none}
    .machine img,.stock,.web,.shade{position:absolute;inset:0;width:100%;height:100%;display:block}
    .machine img{object-fit:cover}
    .stock{transform-origin:0 0;width:500px;height:355px;background:var(--paper);overflow:hidden;box-shadow:-5px 8px 11px #10151b6b}
    .shade{background:linear-gradient(to bottom,#09121687 0,#16212626 5%,transparent 12%,#00000012 61%,#fff2 89%,#0001 100%);mix-blend-mode:multiply}
    .web text{font:400 183px var(--font);letter-spacing:-.03em}
  `)
  const press=api.el('button',{class:'press',type:'button'},root)
  const room=api.el('div',{class:'machine','aria-hidden':true},press)
  api.el('img',{src:p.images?.[0],alt:'',draggable:false},room)
  const stock=api.el('div',{class:'stock'},room)
  const svg=api.svg('svg',{class:'web',viewBox:'0 0 500 355'},stock)
  const feed=api.svg('g',{},svg)
  const names=[0,1,2].map(i=>String(p.words?.[i]??meta.defaults.words[i]).toUpperCase())
  const fg='var(--ink)',bg='var(--paper)',red='var(--accent)'
  // The press bed is oblique to the camera. Project a rectangular proof into its four measured corners.
  const quad=[[130,283],[335,153],[445,304],[218,447]]
  function project(corners){
    const [[a,b],[c,d],[e,f],[g,h]]=corners
    const u=c-e,v=d-f,s=g-e,q=h-f
    const x=a-c+e-g,y=b-d+f-h,det=u*q-v*s
    const m=(x*q-y*s)/det,n=(y*u-x*v)/det
    const projection=[(c-a+m*c)/500,(d-b+m*d)/500,0,m/500,(g-a+n*g)/355,(h-b+n*h)/355,0,n/355,0,0,1,0,a,b,0,1]
    stock.style.transform=`matrix3d(${projection.join(',')})`
  }
  project(quad)
  const proofs=[]
  for(let k=0;k<3;k++){
    const block=api.svg('g',{},feed)
    proofs.push(block)
    api.svg('rect',{width:500,height:355,fill:[bg,red,fg][k]},block)
    api.svg('text',{x:21,y:170,textLength:453,lengthAdjust:'spacingAndGlyphs',fill:[fg,fg,bg][k]},block,names[k])
    const marks=api.svg('g',{transform:'translate(18 184)'},block)
    if(k===0){
      for(let j=0;j<7;j++){
        api.svg('ellipse',{cx:54+j*58,cy:75,rx:54,ry:74,fill:red},marks)
        api.svg('ellipse',{cx:54+j*58,cy:75,rx:19,ry:51,fill:fg,transform:`rotate(22 ${54+j*58} 75)`},marks)
      }
    }else if(k===1){
      for(let j=0;j<12;j++){
        api.svg('path',{d:`M${j*36} 147l32-146h27l-32 146Z`,fill:j%2?bg:fg},marks)
      }
    }else{
      for(let j=0;j<4;j++)api.svg('path',{d:'M0 74L58 0 115 74 58 147Z',fill:red,transform:`translate(${j*115} 0)`},marks)
    }
  }
  api.el('div',{class:'shade'},stock)
  let current=0,pos=0,base=-9,hold,dragged=false,scale=1
  const wrap=k=>((k%3)+3)%3
  function move(value){
    pos=value
    const index=Math.round(pos)
    if(index!==base){
      base=index
      proofs.forEach((item,i)=>{
        const slot=wrap(index-i+1)-1
        item.setAttribute('transform',`translate(0 ${slot*355})`)
      })
      press.setAttribute('aria-label',`${names[wrap(index)]}. Feed the next print.`)
    }
    feed.setAttribute('transform',`translate(0 ${(value-index)*355})`)
  }
  function advance(target){
    const from=pos
    if(wrap(target)!==current){
      current=wrap(target)
      root.dispatchEvent(new CustomEvent('select',{detail:{index:current},bubbles:true,composed:true}))
    }
    api.tween(750,t=>move(from+(target-from)*(1-(1-t)**3)))
  }
  api.resize((w,h)=>{
    scale=Math.max(w/565,h/377,.01)
    room.style.transform=`translate(${(w-565*scale)*.493}px,${(h-377*scale)*.91}px) scale(${scale})`
  })
  api.on(press,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    hold={id:e.pointerId,x:e.clientX,y:e.clientY,start:pos}
    dragged=false
    press.setPointerCapture(e.pointerId)
  })
  api.on(press,'pointermove',e=>{
    if(hold?.id!==e.pointerId)return
    const a=e.clientX-hold.x,b=e.clientY-hold.y
    if(Math.hypot(a,b)>5)dragged=true
    if(dragged)move(hold.start+(.59*a+.81*b)/(scale*189))
  })
  api.on(press,'lostpointercapture',()=>{
    if(hold&&dragged)advance(Math.round(pos))
    hold=null
  })
  api.on(press,'click',e=>{
    if(!dragged||e.detail===0)advance(Math.round(pos)+1)
    dragged=false
  })
  api.on(press,'keydown',e=>{
    const dir={ArrowDown:1,ArrowRight:1,ArrowLeft:-1,ArrowUp:-1}[e.key]
    if(dir){e.preventDefault();advance(Math.round(pos)+dir)}
  })
  function seek(t){
    const i=t<.51?0:1,u=Math.min(1,(t-(i?.51:0))/.38)
    move(i+u*u*(3-2*u))
    current=wrap(Math.round(pos))
  }
  move(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
