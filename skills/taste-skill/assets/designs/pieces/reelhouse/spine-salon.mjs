export const meta={
  id:'spine-salon',title:'Spine salon',kind:'component',ratio:1.75,
  tags:['publishing','book jackets','shelf','print catalogue'],
  use:'Browse a series by spine and ease one volume out to read its cover.',
  interaction:'Tap a title, sweep across the bindings or use the arrow keys to pull out a book. Press Enter to put the cover away or bring it back.',
  defaults:{paper:'#d7d4cb',ink:'#1a1918',accent:'#982331',font:'Archivo, sans-serif',
    images:['@prints/1','@prints/5','@prints/10','@prints/7','@prints/0','@prints/2','@prints/6','@prints/3','@prints/4'],
    titles:['Passage','Corvus','Herbaria','Shell Chair','Everyday Concrete','Nazaré','Refraction','Oxbow','Fonderie'],
    cloth:['#42130f','#24568c','#ffca28','#e9e9e3','#e6e3da','#174844','#19191b','#d3ad77','#9d1117'],duration:1760}
}
export function mount(root,p,api){
  api.css(`
    .library{position:absolute;inset:0;touch-action:pan-y;cursor:grab;user-select:none;outline-offset:-4px}
    .library:active{cursor:grabbing}.library:focus-visible{outline-color:var(--accent)}
    .row,.book,.cover,.binding,.leaves{position:absolute;transform-origin:0 0;transform-style:preserve-3d}
    .row{left:50%;top:50%}
    .book{cursor:pointer}
    .cover{height:100%;width:100%;object-fit:cover;pointer-events:none}
    .hinge{position:absolute;inset:0;background:linear-gradient(90deg,#0007 0%,#0001 1.65%,#0005 2%,#fff5 2.45%,transparent 4%,transparent 99.3%,#0002)}
    .binding{height:100%;display:flex;align-items:center;justify-content:space-between;flex-direction:column;overflow:hidden;padding-block:6% 5%;
      background-image:linear-gradient(90deg,#0006,transparent 11%,#fff2 24%,transparent 59%,#0002 85%,#0008),repeating-linear-gradient(5deg,#0001 0 .45px,transparent .6px 2px)}
    .binding span{writing-mode:vertical-rl;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1;font-weight:650;letter-spacing:-.04em}
    .binding svg{width:46%;flex-shrink:0;margin-top:12%}
    .binding.serif span{font-family:Newsreader,Georgia,serif;font-weight:450}
    .leaves{width:100%;background:repeating-linear-gradient(#ccc4b9,#f6f1e7 1.2px,#e6dbcd 2.4px);border-block:1px solid #0006}
    .base{position:absolute;left:50%;background:var(--ink);opacity:.28;transform:translateX(-50%);border-radius:50%;pointer-events:none}
    .book>*,.binding>*{pointer-events:none}.book .binding,.book .hinge{pointer-events:auto}.hinge{transform:translateZ(.2px)}
  `)
  const shelf=api.el('div',{class:'library',role:'slider',tabindex:0,'aria-label':'Book jackets','aria-valuemin':1,'aria-valuemax':Math.max(1,p.images.length)},root)
  const shadow=api.el('div',{class:'base'},shelf), row=api.el('div',{class:'row'},shelf)
  const books=p.images.map((src,i)=>{
    const node=api.el('div',{class:'book'},row)
    const leaves=api.el('div',{class:'leaves'},node)
    const spine=api.el('div',{class:'binding'+(i%3===1?' serif':''),'data-book':i},node)
    const color=p.cloth[i%p.cloth.length]||p.ink
    spine.style.backgroundColor=color
    const rgb=/^#([0-9a-f]{6})$/i.exec(color)?.[1]?.match(/../g)?.map(h=>parseInt(h,16))||[0,0,0]
    spine.style.color=rgb[0]*.3+rgb[1]*.6+rgb[2]*.1>150?p.ink:'#fffaec'
    const title=p.titles[i%p.titles.length]||'Untitled'
    api.el('span',{},spine,title)
    const mark=api.svg('svg',{viewBox:'0 0 30 30',fill:'none',stroke:'currentColor','stroke-width':1.7},spine)
    api.svg('path',{d:'M3 5L15 10L27 5V21L15 26L3 21ZM15 10V26M7 3L15 6L23 3'},mark)
    api.el('img',{class:'cover',src,alt:'',draggable:false},node)
    api.el('div',{class:'hinge','data-book':i},node)
    return {node,leaves,spine,title,t:.101+.012*(i*7%4),h:.94+.022*(i*5%4)}
  })
  const n=books.length,mid=Math.floor(n/2),clamp=x=>Math.min(n-1,Math.max(0,x)),smooth=t=>t*t*(3-2*t)
  let height=1,available=1,weights=books.map((_,i)=>+(i===mid)),active=mid,drag
  function select(index){
    const changed=index!==active;active=index
    shelf.setAttribute('aria-valuenow',index+1)
    shelf.setAttribute('aria-valuetext',books[index].title)
    if(changed)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function draw(openness){
    weights=openness
    let x=0
    for(const [i,b] of books.entries()){
      const k=openness[i],angle=(.5-.44*k)*Math.PI
      const t=b.t*height,h=b.h*height,w=h*.8
      x+=t*Math.sin(angle)
      const z=height*(.18*k+.009*(i%3))
      b.node.style.transform=`translate3d(${x}px,${.5*height-h}px,${z}px) rotateY(${angle}rad)`
      x+=Math.cos(angle)*w+.004*height
    }
    const scale=Math.min(1,available/Math.max(1,x))
    row.style.transform=`scale(${scale}) rotateX(-10deg) translateX(${-x/2}px)`
    shadow.style.width=x*scale+'px'
    shadow.style.top=`calc(50% + ${height*scale*.43}px)`
  }
  if(!n)return {seek(){},play(){}}
  api.resize((w,h)=>{
    available=.88*w
    height=Math.max(1,Math.min(h*.71,w*.9/(.8+books.reduce((x,b)=>x+b.t,0))))
    shelf.style.perspective=height*5.3+'px'
    shadow.style.height=.126*height+'px';shadow.style.filter='blur('+height*.056+'px)'
    for(const b of books){
      const t=b.t*height
      b.node.style.width=b.h*height*.8+'px';b.node.style.height=b.h*height+'px'
      b.spine.style.width=t+'px';b.spine.style.fontSize=t*.474+'px'
      b.spine.style.transform=`translateZ(${-t}px) rotateY(-90deg)`
      b.leaves.style.height=t+'px'
      b.leaves.style.transform=`translateZ(${-t}px) rotateX(90deg)`
    }
    draw(weights)
  })
  select(mid)
  function reveal(i,show=true){
    i=clamp(i)
    const start=weights.slice()
    select(i)
    api.tween(690,t=>draw(books.map((_,j)=>{
      const u=smooth(Math.max(0,Math.min(1,(t-(j===i ? .115 : 0))/.885)))
      return start[j]*(1-u)+Number(j===i&&show)*u
    })))
  }
  api.on(shelf,'pointerdown',e=>{
    if(e.button||drag)return
    api.stop();shelf.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,i:+(e.target.closest('[data-book]')?.dataset.book??active),v:0,t:e.timeStamp,q:active}
  })
  api.on(shelf,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x
    if(!drag.moved&&Math.abs(dx)<4)return
    drag.moved=true
    const q=clamp(active+dx/(height*.24))
    drag.v=.35*drag.v+.65*(q-drag.q)/Math.max(9,e.timeStamp-drag.t)
    drag.t=e.timeStamp;drag.q=q
    draw(books.map((_,j)=>smooth(Math.max(0,1-Math.abs(q-j)))))
  })
  function end(e){
    if(drag?.id!==e.pointerId)return
    const d=drag;drag=null
    if(!d.moved&&e.type==='pointerup')reveal(d.i,d.i!==active||weights[active]<.5)
    else reveal(Math.round(d.q+(e.timeStamp-d.t<80?d.v*65:0)))
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(shelf,name,end)
  api.on(shelf,'keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')reveal((active+(e.key==='ArrowLeft'?-1:1)+n)%n)
    else if(e.key==='Enter'||e.key===' ')reveal(active,weights[active]<.5)
    else return
    e.preventDefault()
  })
  function seek(t){
    const u=smooth(t),next=(mid+Math.min(n-1,2))%n
    draw(books.map((_,j)=>Number(j===mid)*(1-u)+Number(j===next)*u))
    if(t===0||t===1)select(t?next:mid)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
