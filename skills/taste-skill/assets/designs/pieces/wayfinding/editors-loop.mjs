export const meta={
  id:'editors-loop',title:'Editor’s loop',kind:'component',ratio:1.72,
  tags:['editorial','index','art direction','contact sheet','photography'],
  use:'Select an image department from a pencil-marked contents page.',
  interaction:'Pull the print toward a category, choose a title, or browse using the arrow keys.',
  defaults:{paper:'#f8f6f0',ink:'#312b25',accent:'#d23425',font:'"Instrument Serif", "Times New Roman", serif',
    items:['Portraits','Stills','Places','Details'],images:['@fashion/4','@studio/1','@city/7','@garden/1'],duration:2540}
}
export function mount(root,p,api){
  const words=Array.isArray(p.items)&&p.items.length?p.items.map(String):meta.defaults.items
  const images=Array.isArray(p.images)?p.images:[]
  const n=words.length
  api.css(`.editor{position:absolute;inset:0;overflow:hidden;user-select:none;isolation:isolate}
  .editor .label{position:absolute;transform:translate(-50%,-50%);z-index:6;border:0;background:transparent;color:inherit;padding:0;cursor:pointer;line-height:1;font-family:inherit;font-weight:400;letter-spacing:-.043em;touch-action:manipulation}
  .editor .label span{display:inline-block;width:max-content;white-space:pre;position:absolute;top:50%;left:50%;transform-origin:center}
  .editor .label:focus-visible{outline:2px solid currentColor;outline-offset:3px}
  .editor .label svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
  .editor .deck{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);cursor:grab;touch-action:pinch-zoom}
  .editor .deck:active{cursor:grabbing}
  .editor .print{position:absolute;inset:0;pointer-events:none;overflow:hidden;background:var(--ink);box-shadow:0 .45cqh 1.15cqh #2118101a}
  .editor img{display:block;width:100%;height:100%;object-fit:cover}
  .editor .negative{position:absolute;inset:0;font:inherit;font-size:min(18cqw,32cqh);line-height:1;display:grid;place-items:center;color:var(--paper)}`)
  const stage=api.el('div',{class:'editor',role:'group','aria-label':'Departments'},root)
  const deck=api.el('div',{class:'deck','aria-hidden':true},stage)
  const prints=words.map((word,i)=>{
    const sheet=api.el('div',{class:'print'},deck)
    const letter=api.el('span',{class:'negative'},sheet,word.slice(0,1))
    const src=images.length?images[i%images.length]:null
    if(src){
      const image=api.el('img',{src,alt:'',decoding:'async',draggable:false},sheet)
      api.on(image,'load',()=>letter.style.display='none')
      api.on(image,'error',()=>{image.style.display='none';letter.style.display='grid'})
      if(image.complete&&image.naturalWidth)letter.style.display='none'
    }
    return sheet
  })
  const titles=words.map((word,i)=>{
    const btn=api.el('button',{class:'label',type:'button'},stage)
    const text=api.el('span',{},btn,word)
    const loop=api.svg('svg',{viewBox:'0 0 266 118',preserveAspectRatio:'none','aria-hidden':true},btn)
    const path=api.svg('path',{d:'M177 5 C116 -2 17 20 8 66 C-3 116 147 119 219 93 C285 70 274 18 204 9 C151 1 98 13 61 24',
      fill:'none',stroke:'var(--accent)','stroke-width':'3.8','stroke-linecap':'round',pathLength:1,'stroke-dasharray':'1 1'},loop)
    loop.style.transform='rotate('+(i%2?4:-5)+'deg)'
    return {btn,text,path,x:i%2?.825:.175,y:(Math.floor(i/2)+1)/(Math.ceil((n-(i%2))/2)+1)}
  })
  let chosen=0,front=0,drag=null,width=1,height=1
  const clamp=x=>Math.min(1,Math.max(0,x))
  function size(w,h){
    width=Math.max(1,w);height=Math.max(1,h)
    const printWidth=Math.min(.286*width,.538*height)
    deck.style.width=printWidth+'px'
    deck.style.height=Math.min(height*.738,printWidth*1.52)+'px'
    titles.forEach(({btn,x,y})=>{
      btn.style.left=(100*x)+'%';btn.style.top=(100*y)+'%'
      btn.style.height=Math.min(height*.61/Math.ceil(n/2),width*.144)+'px'
      btn.style.fontSize=Math.min(height*.405/Math.ceil(n/2),width*.104)+'px'
    })
    const lengths=titles.map(({text})=>Math.max(1,text.offsetWidth))
    titles.forEach(({text,btn},i)=>{
      const fit=Math.min(1,width*.238/lengths[i])
      text.style.transform='translate(-50%,-50%) scaleX('+fit+')'
      btn.style.width=Math.max(width*.175,lengths[i]*fit*1.21)+'px'
    })
  }
  api.resize(size)
  root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)size(width,height)})
  function draw(from,to,t,release=null){
    const shift=from!==to?Math.sin(Math.PI*t):0
    const direction=to%2?1:-1
    front=t<.51?from:to
    prints.forEach((sheet,i)=>{
      const depth=(i-front+n)%n
      const a=Math.min(3,(i-from+n)%n),b=Math.min(3,(i-to+n)%n)
      const poses=[-2.6,6.35,-8.5,2.4]
      const angle=poses[a]+(poses[b]-poses[a])*t
      const slide=i===to?1:i===from?-.42:0
      const trail=release&&i===from?(1-t)*(1-t):0
      const dx=trail*(release?.dx||0),dy=trail*(release?.dy||0)
      sheet.style.zIndex=String(n-depth)
      sheet.style.visibility=depth<3||i===to||i===from?'visible':'hidden'
      sheet.style.transform='translate('+(dx*width)+'px,'+(dy*height)+'px) translate('+(shift*direction*slide*36)+'%,'+(-shift*slide*7)+'%) rotate('+(angle+direction*shift*slide*8+dx*80)+'deg) scale('+(1-.026*Math.min(a+(b-a)*t,2))+')'
    })
    titles.forEach(({path,btn},i)=>{
      const amount=to===from?Number(i===to):i===from?clamp(1-t*2.9):i===to?clamp((t-.18)*1.32):0
      path.setAttribute('stroke-dashoffset',1-amount)
      path.style.opacity=amount>0?1:0
      btn.setAttribute('aria-pressed',String(i===chosen))
    })
  }
  function select(index,emit=true,release=null){
    const from=front
    chosen=index
    api.tween(Math.min(780,p.duration*.28),t=>draw(from,index,t*t*(3-2*t),release))
    if(emit)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  titles.forEach(({btn},i)=>{
    api.on(btn,'click',()=>select(i))
    api.on(btn,'keydown',e=>{
      let j=i
      if(e.key==='Home')j=0
      else if(e.key==='End')j=n-1
      else if(e.key==='ArrowRight')j++
      else if(e.key==='ArrowLeft')j--
      else if(e.key==='ArrowDown')j+=n>2?2:1
      else if(e.key==='ArrowUp')j-=n>2?2:1
      else return
      e.preventDefault()
      j=(j+n)%n
      titles[j].btn.focus({preventScroll:true})
      select(j)
    })
  })
  function local(e){
    const r=stage.getBoundingClientRect()
    return [(e.clientX-r.left)/(r.width||1),(e.clientY-r.top)/(r.height||1)]
  }
  api.on(deck,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop()
    deck.setPointerCapture(e.pointerId)
    const [x,y]=local(e)
    drag={id:e.pointerId,x,y,to:(front+1)%n}
  })
  api.on(deck,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const [x,y]=local(e)
    if(Math.hypot(x-drag.x,y-drag.y)<.022)return
    let best=Infinity
    titles.forEach((item,i)=>{
      const distance=Math.hypot((item.x-x)*width,(item.y-y)*height)
      if(distance<best){best=distance;drag.to=i}
    })
    titles.forEach(({path},i)=>{path.setAttribute('stroke-dashoffset',i===drag.to?0:1);path.style.opacity=i===drag.to?1:0})
    const dx=Math.max(-.1,Math.min(.1,x-drag.x)),dy=Math.max(-.14,Math.min(.14,y-drag.y))
    drag.dx=dx;drag.dy=dy
    prints[front].style.transform='translate('+(dx*width)+'px,'+(dy*height)+'px) rotate('+(dx*80-2.6)+'deg)'
  })
  api.on(deck,'pointerup',e=>{if(e.pointerId===drag?.id){const release=drag;drag=null;select(release.to,true,release)}})
  api.on(deck,'lostpointercapture',e=>{if(e.pointerId===drag?.id){const release=drag;drag=null;select(chosen,false,release)}})
  function seek(t){
    const travel=t*Math.min(n-1,3)
    const from=Math.floor(travel),to=Math.min(n-1,from+1)
    const v=clamp((travel-from)*1.17)
    chosen=v<.5?from:to
    draw(from,to,v*v*(3-2*v))
  }
  draw(0,0,1)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
