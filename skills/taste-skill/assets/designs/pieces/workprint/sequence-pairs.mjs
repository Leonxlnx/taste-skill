export const meta={
  id:'sequence-pairs',title:'Sequence pairs',kind:'component',
  tags:['sequencing','lookbook','art direction','photography'],
  use:'Exchange the lead portrait and supporting photographs in a three-image editorial sequence.',
  interaction:'Choose any two photographs to exchange them, or drag one onto another. The arrow keys swap a focused image with its neighbour. Escape restores the original order.',
  ratio:1.75,defaults:{paper:'#f8f8f4',ink:'#222120',accent:'#b82c34',font:'Newsreader, Georgia, serif',
    images:['@fashion/1','@fashion/0','@fashion/4'],captions:['The brim','Polka dots','Twin mirrors'],duration:1900}
}

export function mount(root,p,api){
  api.css(`
    .sheet{position:absolute;inset:5% 3.2% 2%;isolation:isolate}
    .frame{position:absolute;display:flex;flex-direction:column;justify-content:stretch;align-items:stretch;
      border:none;padding:0;background:var(--paper);touch-action:pan-y;cursor:grab;user-select:none;outline-offset:1px}
    .frame:active{cursor:grabbing}
    .crop{flex:1;overflow:hidden;position:relative;background:color-mix(in srgb,var(--ink) 8%,var(--paper))}
    .crop img{display:block;width:100%;height:100%;position:absolute;inset:0;object-fit:cover;pointer-events:none}
    .caption{height:min(11cqh,8cqw);font-size:min(2.4cqw,4.7cqh);letter-spacing:-.03em;display:flex;
      justify-content:center;align-items:center;gap:.45em;line-height:1}
    .caption span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:76%;padding:.08em 0}
    .caption svg{width:1em;height:1em;flex:none}
    .frame[aria-pressed=true],.frame:hover,.frame:focus-visible{color:var(--accent)}
    .frame[aria-pressed=true] .crop:after{content:'';position:absolute;inset:0;box-shadow:inset 0 0 0 max(2px,.55cqmin) var(--accent)}
    .frame[aria-pressed=true] svg{transform:rotate(180deg)}
    .status{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(100%)}
    @container (aspect-ratio < 11/10){
      .sheet{inset:4% 4% 2%}
      .caption{height:min(8cqh,10cqw);font-size:min(4.3cqw,4.5cqh)}
      .frame{touch-action:manipulation}
    }
  `)
  const sheet=api.el('div',{class:'sheet',role:'group','aria-label':'Swap any two pictures'},root)
  const status=api.el('div',{class:'status','aria-live':'polite'},root)
  const single=new Set(p.images||[]).size===1
  const original=[0,1,2], labels=original.map(i=>
    single&&p.captions?.[i]===meta.defaults.captions[i]?['Detail','Full frame','Close-up'][i]:p.captions?.[i]||'Photograph '+(i+1))
  let order=original,selected=-1,gesture=null,slots=[],state=null
  const frames=original.map(i=>{
    const button=api.el('button',{class:'frame',type:'button',title:'Swap '+labels[i]},sheet)
    const crop=api.el('div',{class:'crop'},button)
    const photo=api.el('img',{src:p.images?.[i%p.images.length],alt:'',draggable:false},crop)
    photo.style.objectPosition='50% 36%'
    if(single){
      photo.style.transformOrigin=[18,50,82][i]+'% 36%'
      photo.style.transform='scale('+[1.38,1,1.76][i]+')'
    }
    const cap=api.el('div',{class:'caption'},button)
    api.el('span',{},cap,labels[i])
    const icon=api.svg('svg',{viewBox:'0 0 24 24','aria-hidden':true},cap)
    api.svg('path',{d:'M2 8H21L16 3M22 16H3L8 21',fill:'none',stroke:'currentColor','stroke-width':1.45},icon)
    api.on(button,'pointerdown',e=>{
      if(e.button!==0||!e.isPrimary)return
      settle()
      gesture={id:e.pointerId,x:e.clientX,y:e.clientY,from:i,over:-1}
      button.setPointerCapture(e.pointerId)
    })
    api.on(button,'pointermove',e=>{
      if(gesture?.id!==e.pointerId||Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)<5)return
      const target=frames.findIndex(el=>{
        const r=el.getBoundingClientRect()
        return e.clientX>=r.left&&e.clientX<r.right&&e.clientY>=r.top&&e.clientY<r.bottom
      })
      gesture.over=target
      mark(i,target)
    })
    api.on(button,'pointercancel',()=>{gesture=null;mark(selected)})
    api.on(button,'click',e=>{
      const over=e.detail?gesture?.over:-1
      gesture=null
      settle()
      if(over>=0&&over!==i)return swap(i,over)
      if(selected>=0&&selected!==i)return swap(selected,i)
      selected=selected===i?-1:i
      mark(selected)
      status.textContent=selected<0?'Selection cleared':labels[i]+'. Choose a second picture.'
    })
    api.on(button,'keydown',e=>{
      const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key]
      if(step){e.preventDefault();settle();swap(i,order[(order.indexOf(i)+step+3)%3])}
      if(e.key==='Escape'){settle();change(original,i)}
    })
    return button
  })
  function mark(a,b=-1){
    frames.forEach((f,i)=>{
      f.setAttribute('aria-pressed',String(i===a||i===b))
      f.setAttribute('aria-label',labels[i]+', position '+(order.indexOf(i)+1)+' of three. Choose to swap.')
    })
  }
  function draw(from,to,lead,t){
    state=[from,to,lead,t]
    const lift=Math.sin(Math.PI*t)
    frames.forEach((frame,i)=>{
      const s=slots[from.indexOf(i)], d=slots[to.indexOf(i)]
      const k=i===lead?1:-1
      const move=s!==d
      const [x,y,w,h]=s.map((v,j)=>v+(d[j]-v)*t)
      Object.assign(frame.style,{
        left:x+'%',top:y+'%',width:w+'%',height:h+'%',zIndex:move?i===lead?'3':'2':'1',
        transform:move?'translateY('+(-k*13*lift)+'%) scale('+(1-.19*lift)+')':'none',
        boxShadow:move&&lift>.001?'0 1cqmin 4cqmin rgb(26 11 8 / '+(lift*.19)+')':'none'
      })
    })
  }
  api.resize((w,h)=>{
    slots=w/h<1.1?[[0,0,100,42],[0,43,49,57],[51,43,49,57]]:
      [[0,7,28,86],[29,0,42,100],[72,7,28,86]]
    if(state)draw(...state)
    else draw(order,order,-1,1)
  })
  function settle(){api.stop();draw(order,order,-1,1);mark(selected)}
  function change(next,i){
    const from=order
    order=next;selected=-1;mark(-1)
    api.tween(560,t=>draw(from,next,i,t*t*(3-2*t)))
    status.textContent=next.map(j=>labels[j]).join(', ')
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i,order:[...order]},bubbles:true,composed:true}))
  }
  function swap(i,j){
    change(order.map(v=>v===i?j:v===j?i:v),i)
  }
  function seek(t){
    const end=[1,0,2],k=Math.max(0,Math.min(1,(t-.15)/.66))
    selected=-1
    order=k<.5?original:end
    mark(t>.05&&t<.22?0:-1)
    draw(original,end,0,k*k*(3-2*k))
  }
  mark(-1)
  return {seek,play(){api.tween(p.duration,seek)}}
}
