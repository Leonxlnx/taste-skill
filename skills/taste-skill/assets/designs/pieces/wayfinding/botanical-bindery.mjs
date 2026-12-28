export const meta={
  id:'botanical-bindery',title:'Botanical bindery',kind:'component',ratio:1.55,
  tags:['collection','book','index','photography','accordion'],
  use:'Open a volume in a field guide or browse photographic collections by title.',
  interaction:'Pull across the spines, tap a volume or use the arrow keys to open a book.',
  defaults:{paper:'#f4efdc',ink:'#1a3326',accent:'#d3ea60',font:'"Newsreader", Georgia, serif',
    items:['Meadow','Orchard','Glasshouse','Wetland','Woodland'],
    images:['@garden/0','@garden/1','@garden/2','@garden/3','@garden/4'],duration:2460}
}

export function mount(root,p,api){
  const words=Array.isArray(p.items)&&p.items.length?p.items.map(String):meta.defaults.items
  const images=Array.isArray(p.images)?p.images:[]
  const n=words.length,initial=Math.floor(n/2)
  api.css(`.bindery{position:absolute;inset:0;cursor:pointer;outline:none;overflow:hidden;user-select:none;touch-action:pan-y pinch-zoom;background:var(--ink)}
  .bindery:focus-visible:after{content:'';position:absolute;inset:5px;border:2px solid var(--accent);mix-blend-mode:difference;pointer-events:none}
  .bindery:active{cursor:ew-resize}
  .bindery .volume{position:absolute;top:0;bottom:0;overflow:hidden}
  .bindery .volume:after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(0,0,0,.24),transparent min(1.05cqw,14%),transparent 90%,rgba(0,0,0,.025) 97%,rgba(0,0,0,.13))}
  .bindery .spine,.bindery .cover{position:absolute;line-height:1;letter-spacing:-.061em;white-space:pre;font-weight:450;width:max-content;transform-origin:center}
  .bindery .spine{top:46%;left:50%}
  .bindery .cover{top:89%;left:50%}
  .bindery .flower{position:absolute;left:50%;bottom:5%;overflow:visible}
  .bindery .plate{position:absolute;top:3.6%;height:72.4%;left:50%;overflow:hidden;background:currentColor}
  .bindery .plate img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
  .bindery .plate svg{width:53%;height:100%;position:absolute;left:23.5%}
  .bindery *{pointer-events:none}`)
  const stage=api.el('div',{class:'bindery',tabindex:0,role:'listbox','aria-label':'Volumes','aria-orientation':'horizontal'},root)
  const paper='var(--paper)',ink='var(--ink)',accent='var(--accent)'
  const dyes=[[paper,ink],[ink,paper],[accent,ink],['color-mix(in srgb,var(--ink) 23%,var(--paper))',ink],[ink,accent]]
  function imprint(parent,petals,color){
    const svg=api.svg('svg',{viewBox:'-52 -52 104 104',fill:color,'aria-hidden':true},parent)
    const radius=petals<7?12:8.5
    for(let i=0;i<petals;i++)
      api.svg('ellipse',{cx:0,cy:-26,rx:radius,ry:22,transform:'rotate('+(i*360/petals)+')'},svg)
    return svg
  }
  const books=words.map((word,i)=>{
    const [ground,color]=dyes[i%dyes.length]
    const el=api.el('div',{class:'volume',role:'option',id:'volume-'+i,'aria-label':word},stage)
    el.style.background=ground;el.style.color=color
    const spine=api.el('div',{class:'spine','aria-hidden':true},el,word)
    const flower=imprint(el,5+i%5,'currentColor')
    flower.setAttribute('class','flower')
    const plate=api.el('div',{class:'plate','aria-hidden':true},el)
    const fallback=imprint(plate,5+i%5,ground)
    let photo
    if(images.length&&images[i%images.length]){
      photo=api.el('img',{src:images[i%images.length],alt:'',draggable:false,decoding:'async'},plate)
      api.on(photo,'load',()=>fallback.style.display='none')
      api.on(photo,'error',()=>{photo.style.display='none';fallback.style.display='block'})
      if(photo.complete&&photo.naturalWidth)fallback.style.display='none'
    }
    const cover=api.el('div',{class:'cover','aria-hidden':true},el,word)
    return {el,plate,photo,spine,cover,flower,spineFit:1,coverFit:1}
  })
  const focus=i=>words.map((word,j)=>Number(j===i))
  const clamp=x=>Math.min(1,Math.max(0,x))
  const bound=x=>Math.min(n-1,Math.max(0,x))
  let chosen=initial,weights=focus(initial),width=1,height=1,strip=1,open=1,drag=null,edges=[]
  function reveal(a,b,q){
    let left=0,dominant=0
    weights=a.map((v,i)=>v+(b[i]-v)*q)
    books.forEach(({el,plate,photo,spine,cover,flower,spineFit,coverFit},i)=>{
      const part=weights[i],w=strip+(open-strip)*part
      if(part>weights[dominant])dominant=i
      const folded=clamp(1-2.7*part),shown=clamp((part-.28)/.72)
      el.style.width=(w+.35)+'px'
      el.style.left=left+'px'
      plate.style.opacity=clamp((part-.04)*1.46)
      plate.style.transform='translateX(-50%)'
      if(photo)photo.style.transform='scale('+(1+.15*(1-part))+') translateX('+((i%2?1:-1)*4*(1-part))+'%)'
      plate.style.clipPath='inset(0 '+(48*(1-shown))+'%)'
      spine.style.opacity=folded
      spine.style.transform='translate(-50%,-50%) rotate(-90deg) scale('+spineFit+','+(.32+.68*folded)+')'
      flower.style.opacity=folded
      flower.style.transform='translateX(-50%) rotate('+(part*105)+'deg) scale('+(.5+.5*folded)+')'
      cover.style.opacity=shown
      cover.style.transform='translate(-50%,'+(-50+(1-shown)*110)+'%) scaleX('+coverFit+')'
      left+=w
      edges[i]=left
      el.setAttribute('aria-selected',chosen===i?'true':'false')
    })
    stage.setAttribute('aria-activedescendant','volume-'+dominant)
  }
  function size(w,h){
    width=Math.max(1,w);height=Math.max(1,h)
    strip=Math.min(width*.119,width*.485/Math.max(1,n-1),height*.22)
    open=width-(n-1)*strip
    books.forEach(({spine,cover,flower,plate})=>{
      spine.style.fontSize=Math.min(strip*.68,height*.13)+'px'
      cover.style.fontSize=Math.min(height*.163,open*.24)+'px'
      flower.style.width=Math.min(strip*.5,height*.09)+'px'
      plate.style.width=Math.max(open*.85,open-.071*height)+'px'
    })
    books.forEach(book=>{
      book.spineFit=Math.min(1,height*.73/Math.max(1,book.spine.offsetWidth))
      book.coverFit=Math.min(1,open*.878/Math.max(1,book.cover.offsetWidth))
    })
    reveal(weights,weights,0)
  }
  api.resize(size)
  root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)size(width,height)})
  function choose(index,send=true){
    const from=weights.slice(),to=focus(index)
    chosen=index
    api.tween(Math.min(850,p.duration*.31),t=>{
      const q=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2
      reveal(from,to,q)
    })
    if(send) root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function xOf(e){
    const r=stage.getBoundingClientRect()
    return width*(e.clientX-r.left)/(r.width||1)
  }
  api.on(stage,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    stage.setPointerCapture(e.pointerId)
    stage.focus({preventScroll:true})
    const x=xOf(e)
    const hit=edges.findIndex(edge=>x<=edge)
    drag={id:e.pointerId,x,hit:hit<0?n-1:hit,from:chosen,moved:false,dest:chosen}
  })
  api.on(stage,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const dx=xOf(e)-drag.x
    if(!drag.moved && Math.abs(dx)<4)return
    if(!drag.moved)api.stop()
    drag.moved=true
    const at=bound(drag.from-dx/Math.max(width*.15,strip*1.25))
    drag.dest=Math.round(at)
    const low=Math.floor(at),high=Math.ceil(at)
    reveal(focus(low),focus(high),at-low)
  })
  api.on(stage,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    const index=drag.moved?drag.dest:drag.hit
    drag=null
    choose(index)
  })
  api.on(stage,'lostpointercapture',e=>{if(e.pointerId===drag?.id){drag=null;choose(chosen,false)}})
  api.on(stage,'keydown',e=>{
    let next=chosen
    if(e.key==='ArrowRight'||e.key==='ArrowDown')next++
    else if(e.key==='ArrowLeft'||e.key==='ArrowUp')next--
    else if(e.key==='Home')next=0
    else if(e.key==='End')next=n-1
    else if(e.key!=='Enter'&&e.key!==' ')return
    e.preventDefault();choose(bound(next))
  })
  function seek(t){
    const trail=[initial,0,n-1]
    const z=clamp(t)*2,i=Math.min(1,Math.floor(z)),k=clamp((z-i)*1.2)
    const q=k*k*k*(10+k*(6*k-15))
    chosen=trail[i+Number(q>=.5)]
    reveal(focus(trail[i]),focus(trail[i+1]),q)
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
