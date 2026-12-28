export const meta={
  id:'carbon-casting',title:'Carbon casting',kind:'component',ratio:1.72,
  tags:['fashion','cursor trail','contact sheet'],
  use:'Cast a lookbook from eight loose portrait prints and inspect the full contact sheet.',
  interaction:'Move the pointer or draw to lay down portraits. Tap or press Space to file the prints. Pick a print to bring it forward. Arrows select and Enter opens a new trail.',
  defaults:{paper:'#e4e6f4',ink:'#14151a',accent:'#fa443e',font:'Anton, Impact, sans-serif',text:'TRACE',
    images:['@fashion/6','@fashion/2','@fashion/9','@fashion/1','@fashion/5','@fashion/8','@fashion/4','@fashion/0'],duration:3150}
}

export function mount(root,p,api){
  api.css(`
    .desk{position:absolute;inset:0;cursor:crosshair;touch-action:pan-y;user-select:none;isolation:isolate}
    .desk:focus-visible{outline-offset:-4px}
    .desk>*{position:absolute;left:0;top:0;pointer-events:none}
    .slug{width:100%;height:100%;fill:var(--ink);font:500 350px var(--font);letter-spacing:-.02em}
    .stock{background:var(--paper);box-shadow:0 .4cqmin 1.4cqmin #16152726;transform-origin:50% 50%}
    .stock img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 39%}
    .desk[data-file] {cursor:pointer}
    .desk[data-file] .stock[data-pick]::after{content:"";position:absolute;inset:-1.6%;border:.55cqmin solid var(--accent)}
  `)
  const desk=api.el('div',{class:'desk',tabindex:0,role:'group','aria-label':p.text+'. '+meta.interaction},root)
  const word=api.svg('svg',{class:'slug',viewBox:'0 0 1000 550',preserveAspectRatio:'none','aria-hidden':true},desk)
  api.svg('text',{x:28,y:423,textLength:944,lengthAdjust:'spacingAndGlyphs'},word,p.text)
  const prints=Array.from({length:8},(_,i)=>{
    const sheet=api.el('div',{class:'stock'},desk)
    api.el('img',{src:p.images[i%p.images.length],alt:'',draggable:false},sheet)
    return sheet
  })
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
  const mix=(a,b,t)=>a+(b-a)*t
  let W=1,H=1,selected=7,filed=false,pose=[],demo=0,staging=false,down=null,origin=null
  function ripple(phase=0){
    return prints.map((_,rank)=>{
      const u=rank/7, theta=6.75*u+1.86+phase*6.28
      const x=.1+u*.765+.047*Math.sin(phase*Math.PI)*Math.cos(2.8*u+phase*5)
      const y=.475+.208*Math.sin(theta)+.025*Math.cos(17*u)
      const s=.62+u*.49+(rank===7?.2:0)
      const w=Math.min(W*.185,H*.338)*s
      return [x*W,y*H,w,1.39*w,Math.cos(theta)*14+(rank%3-1)*5]
    })
  }
  function contact(i){
    const cols=W/H<.93?2:4,rows=8/cols
    const cw=W*.96/cols,ch=H*.94/rows
    const gap=Math.min(W,H)*.012
    return [W*.02+(i%cols+.5)*cw,H*.03+(Math.floor(i/cols)+.5)*ch,cw-gap,ch-gap,0]
  }
  function render(rows,focus,file){
    pose=rows
    desk.toggleAttribute('data-file',file)
    prints.forEach((card,i)=>{
      const rank=(i+7-focus+8)%8
      const [x,y,w,h,deg]=rows[i]
      card.style.width=w+'px'
      card.style.height=h+'px'
      card.style.transform='translate3d('+(x-w/2)+'px,'+(y-h/2)+'px,0) rotate('+deg+'deg)'
      card.style.zIndex=rank+1
      card.toggleAttribute('data-pick',i===focus)
    })
  }
  function blend(a,b,t){return a.map((v,k)=>mix(v,b[k],t))}
  const arrange=(path,focus)=>prints.map((_,i)=>path[(i+7-focus+8)%8])
  function seek(t){
    demo=t
    selected=7
    filed=t===1
    origin=null
    staging=false
    const path=ripple(ease(t/.643)*1.48)
    const rows=path.map((print,i)=>blend(print,contact(i),ease((t-.55-i*.016)/.338)))
    word.style.opacity=1-ease((t-.56)/.18)
    render(rows,selected,filed)
  }
  function select(index){
    if(index===selected)return
    selected=index
    root.dispatchEvent(new CustomEvent('select',{detail:{index:index%p.images.length},bubbles:true,composed:true}))
  }
  function file(open,index=selected){
    select(index)
    origin=null
    demo=null
    const before=pose
    const after=open?prints.map((_,i)=>contact(i)):arrange(ripple(),selected)
    const opacity=+word.style.opacity
    filed=open
    staging=true
    api.tween(750,t=>{
      word.style.opacity=mix(opacity,open?0:1,ease(t*1.6))
      render(before.map((v,i)=>blend(v,after[i],ease((t-((selected+8-i)%8)*.033)/.769))),selected,open&&t===1)
      if(t===1)staging=false
    })
  }
  function place(e){
    const r=desk.getBoundingClientRect()
    return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]
  }
  function gridPick(x,y){
    return prints.reduce((best,_,i)=>{
      const [a,b]=contact(i),[c,d]=contact(best)
      return (x-a)**2+(y-b)**2<(x-c)**2+(y-d)**2?i:best
    },0)
  }
  function stamp(x,y){
    if(!origin){origin=[x,y];return}
    const dx=x-origin[0],dy=y-origin[1],distance=Math.hypot(dx,dy)
    const step=Math.min(W*.118,H*.202)
    if(distance<step)return
    const before=pose.slice(),next=pose.map(a=>a.slice())
    const count=Math.min(8,Math.floor(distance/step))
    let lead=selected
    for(let i=1;i<=count;i++){
      lead=(lead+1)%8
      const w=Math.min(W*.241,H*.416)
      const xx=origin[0]+dx*i/count,yy=origin[1]+dy*i/count
      const angle=Math.max(-20,Math.min(20,dy/distance*13+Math.cos(lead*12.3)*7))
      next[lead]=[xx,yy,w,w*1.39,angle]
      before[lead]=[xx-dx/count*.46,yy-dy/count*.46,w*.4,w*.56,angle*1.6]
    }
    origin=[x,y]
    demo=null
    select(lead)
    next.forEach((a,i)=>{
      const s=1-((lead+8-i)%8)*.084
      a[2]=Math.min(W*.241,H*.416)*s
      a[3]=a[2]*1.39
    })
    word.style.opacity=1
    api.tween(255,t=>render(before.map((a,i)=>blend(a,next[i],1-(1-t)**3)),selected,false))
  }
  api.on(desk,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    down=place(e)
    origin=down
    desk.setPointerCapture(e.pointerId)
  })
  api.on(desk,'pointermove',e=>{
    if(staging||!e.isPrimary)return
    const [x,y]=place(e)
    if(!filed){if(e.pointerType==='mouse'||down)stamp(x,y)}
    else if(e.pointerType==='mouse'){
      const i=gridPick(x,y)
      prints.forEach((el,k)=>el.toggleAttribute('data-pick',k===i))
    }
  })
  api.on(desk,'pointerup',e=>{
    if(!down||!e.isPrimary)return
    const [x,y]=place(e)
    const tap=Math.hypot(x-down[0],y-down[1])<8
    down=null
    if(tap)file(!filed,filed?gridPick(x,y):selected)
  })
  api.on(desk,'pointercancel',()=>{down=origin=null})
  api.on(desk,'pointerleave',()=>{origin=null})
  api.on(desk,'keydown',e=>{
    const cols=W/H<.93?2:4
    const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols}[e.key]
    if(step)file(filed,(selected+step+8)%8)
    else if(e.key===' '||e.key==='Enter')file(!filed)
    else return
    e.preventDefault()
  })
  api.resize((w,h)=>{
    W=Math.max(1,w);H=Math.max(1,h)
    if(demo!==null)seek(demo)
    else {api.stop();staging=false;render(filed?prints.map((_,i)=>contact(i)):arrange(ripple(),selected),selected,filed);word.style.opacity=filed?0:1}
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
