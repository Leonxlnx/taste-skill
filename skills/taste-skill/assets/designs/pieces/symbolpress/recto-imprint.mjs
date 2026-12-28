export const meta = {
  id:'recto-imprint',title:'Recto imprint',kind:'component',
  tags:['editorial','imprint','publishing','page turn','books'],
  use:'Leaf through an imprint’s titles using the open book in its publisher’s device.',
  interaction:'Pull a page in either direction, tap a side of the book, or use the arrow keys.',
  ratio:1.55,
  defaults:{paper:'#f8f8f4',ink:'#111110',accent:'#bf1824',font:'"Newsreader",Georgia,serif',
    text:'Recto',books:['The Inland Sea','Birds at Dusk','New Mosses','After the Snow'],
    authors:['Marie Lorne','K. Y. Lee','E. Strøm','J. R. Vale'],duration:1250}
}
export function mount(root,p,api){
  api.css(`
    .reading{position:absolute;inset:0;display:grid;grid-template-columns:35% minmax(0,1fr);padding:5.5cqw;gap:4cqw;align-items:center}
    .type{min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:min(3cqh,2cqw)}
    .press{font-weight:550;letter-spacing:-.08em;line-height:1;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis;padding-top:.12em}
    .edition{display:grid;gap:.24em;font:500 min(2.65cqw,5.1cqh)/1.07 "Archivo",Arial,sans-serif;letter-spacing:-.035em;width:100%}
    .book,.author{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
    .author{color:var(--accent)}
    .leaves{position:relative;display:block;width:100%;height:100%;min-height:0;border:0;padding:0;background:none;cursor:grab;touch-action:pan-y}
    .leaves:active{cursor:grabbing}
    svg{width:100%;height:100%;display:block;overflow:visible}
    @container (aspect-ratio<1.12){
      .reading{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;gap:0;padding:7cqh 6cqw 10cqh}
      .leaves{grid-row:1}
      .type{align-items:center;text-align:center;gap:1cqh}
      .edition{font-size:min(5.3cqw,4.2cqh)}
    }
  `)
  const reading=api.el('div',{class:'reading'},root)
  const type=api.el('div',{class:'type'},reading)
  const name=api.el('div',{class:'press'},type,p.text)
  const edition=api.el('div',{class:'edition'},type)
  const book=api.el('span',{class:'book'},edition)
  const author=api.el('span',{class:'author'},edition)
  const leaves=api.el('button',{class:'leaves',type:'button'},reading)
  const svg=api.svg('svg',{viewBox:'-380 -332 760 664',fill:'currentColor','aria-hidden':'true'},leaves)
  const page=(parent,ink)=>api.svg('path',{fill:ink},parent)
  const boards=page(svg,'currentColor')
  boards.setAttribute('d','M-350 -7Q-192 -4 -10 145V259Q-140 135 -350 149ZM350 -7Q192 -4 10 145V259Q140 135 350 149Z')
  const bookends=[-1,1].map(side=>{
    const g=api.svg('g',{transform:`scale(${side} 1)`},svg)
    return Array.from({length:5},()=>page(g,'currentColor'))
  })
  const fly=page(svg,'var(--accent)')
  const next=page(svg,'var(--accent)')
  const ribbon=page(svg,'var(--accent)')
  ribbon.setAttribute('d','M-10 207L77 149L77 305L42 277L7 321L7 229Z')
  const list=p.books?.length?p.books:[p.text]
  let index=-1,from=0,direction=1,hold=null,suppress=false
  function select(i){
    if(i===index)return
    index=i
    book.textContent=String(list[i])
    author.textContent=String(p.authors?.[i]||'')
    leaves.setAttribute('aria-label',[p.text,list[i],author.textContent,'Turn the page'].join('. '))
  }
  function draw(q){
    const lifted=Math.sin(Math.PI*q)
    select((from+(q<.5?0:direction)+list.length)%list.length)
    edition.style.opacity=String(1-lifted**7)
    edition.style.transform=`translateX(${-Math.sin(q*2*Math.PI)*direction*4}%)`
    bookends.forEach((bank,n)=>{
      const side=n===0?-1:1
      bank.forEach((leaf,i)=>{
        const travel=lifted*(6+i*3)*side*direction
        const rise=76+i*49
        const outer=333-12*i-8*i*i
        const edge=outer+travel
        const deep=116-i*5
        const near=9+2*i
        // Every spread diverges from a single sewn spine. The narrowing outer edge reads as a fan.
        leaf.setAttribute('d',`M${near} ${110-i*44}
          Q${edge*.47} ${-rise+28} ${edge} ${-rise}
          V${-rise+deep} Q${edge*.52} ${-rise+deep+19} ${near} ${235-i*44}Z`)
        leaf.setAttribute('stroke','var(--paper)')
        leaf.setAttribute('stroke-width',12)
        leaf.setAttribute('stroke-linejoin','round')
      })
    })
    const u=direction>0?q:1-q
    const turn=Math.cos(Math.PI*u)
    const pageShape=(v,sweep)=>{
      const end=138*v,corner=(19+sweep*64)*v
      return `M0 22 Q${corner} ${-191-52*sweep} ${end} ${-265-20*sweep}
        V${-179-20*sweep} Q${corner} ${-105-52*sweep} 0 108Z`
    }
    fly.setAttribute('d',pageShape(turn,lifted))
    fly.setAttribute('opacity',Math.min(1,4*(1-u)))
    const appear=Math.max(0,2*u-1)
    next.setAttribute('d',pageShape(Math.sin(appear*Math.PI*.5),0))
    ribbon.setAttribute('transform',`rotate(${direction*lifted*-15} 41 185)`)
  }
  function seek(t){from=0;direction=1;draw(t)}
  function publish(i){root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))}
  function turnPage(dir,emit){
    from=index;direction=dir
    api.tween(p.duration,t=>draw(t*t*(3-2*t)))
    if(emit)publish((from+dir+list.length)%list.length)
  }
  api.on(leaves,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop()
    suppress=false
    from=index
    const bounds=leaves.getBoundingClientRect()
    hold={id:e.pointerId,x:e.clientX,width:Math.max(1,bounds.width),q:0}
    leaves.setPointerCapture(e.pointerId)
  })
  api.on(leaves,'pointermove',e=>{
    if(e.pointerId!==hold?.id)return
    const dx=e.clientX-hold.x
    if(Math.abs(dx)<5&&!suppress)return
    suppress=true
    direction=dx<0?1:-1
    hold.q=Math.min(1,Math.abs(dx)/(hold.width*.56))
    draw(hold.q)
  })
  api.on(leaves,'pointerup',e=>{
    if(hold?.id!==e.pointerId)return
    const start=hold.q
    hold=null
    if(!suppress)return
    const goal=start>.34?1:0
    api.tween(p.duration*.52,t=>draw(start+(goal-start)*(1-(1-t)**3)))
    if(goal)publish((from+direction+list.length)%list.length)
  })
  api.on(leaves,'lostpointercapture',()=>{
    if(hold){hold=null;draw(0)}
  })
  api.on(leaves,'click',e=>{
    if(e.detail&&suppress){suppress=false;return}
    const b=leaves.getBoundingClientRect()
    turnPage(!e.detail||e.clientX>b.left+b.width*.5?1:-1,true)
  })
  api.on(leaves,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();turnPage(e.key==='ArrowRight'?1:-1,true)
    }
  })
  api.resize((w,h)=>{
    name.style.fontSize=Math.min(h*.205,(w<1.12*h?.84:.309)*w/Math.max(1,String(p.text).length*.474))+'px'
  })
  seek(0)
  return {seek,play:()=>turnPage(1,false)}
}
