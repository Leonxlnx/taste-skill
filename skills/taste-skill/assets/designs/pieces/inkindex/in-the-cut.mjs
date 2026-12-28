export const meta={
  id:'in-the-cut',title:'In the cut',kind:'component',ratio:1.55,
  tags:['editorial','fashion','index','lookbook','typography'],
  use:'Open up the space between the words of a fashion story to show the associated look.',
  interaction:'Hover or focus a title to try a look. Tap or press Enter to keep it. Arrow keys move between stories.',
  defaults:{paper:'#fff8f8',ink:'#260c12',accent:'#bf0026',font:'"Instrument Serif",Georgia,serif',
    stories:['High Contrast','After Hours','Cold Front','Dress Code'],
    images:['@fashion/4','@fashion/2','@fashion/3','@fashion/7'],duration:3300}
}
export function mount(root,p,api){
  const words=(Array.isArray(p.stories)&&p.stories.length?p.stories:meta.defaults.stories).map(String)
  const n=words.length,start=Math.min(1,n-1),one=i=>words.map((_,j)=>+(j===i))
  let chosen=start,shown=start,amount=one(start),w=1,h=1,pitch=1,extra=1,size=1
  api.css(`
    .looks{position:absolute;inset:0;user-select:none;touch-action:manipulation}
    .look{position:absolute;display:flex;justify-content:center;align-items:center;width:100%;border:0;background:none;cursor:pointer;padding:0;left:0;top:0}
    .look:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
    .look span{display:block;flex:none;pointer-events:none}
    .look .title{display:flex;align-items:center;line-height:1;letter-spacing:-.043em;white-space:pre}
    .look .pull{position:relative;overflow:hidden;background:var(--accent);line-height:0}
    .look img{position:absolute;left:50%;top:50%;height:100%;object-fit:cover;object-position:50% 40%}
  `)
  const looks=api.el('div',{class:'looks',role:'group','aria-label':'Fashion stories'},root)
  const rows=words.map((word,i)=>{
    const parts=word.trim().split(/\s+/),cut=Math.ceil(parts.length/2)
    const a=parts.slice(0,cut).join(' '),b=parts.slice(cut).join(' ')
    const el=api.el('button',{class:'look',type:'button','aria-label':word||'Look '+(i+1)},looks)
    const title=api.el('span',{class:'title','aria-hidden':true},el)
    const left=api.el('span',{},title,a)
    const pull=api.el('span',{class:'pull'},title)
    const img=api.el('img',{src:p.images?.[i%p.images?.length],alt:'',draggable:false},pull)
    const right=api.el('span',{},title,b)
    api.on(el,'pointerenter',e=>{if(e.pointerType==='mouse')preview(i)})
    api.on(el,'focus',()=>preview(i))
    api.on(el,'click',()=>{
      chosen=i;pressed();preview(i)
      root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
    })
    api.on(el,'keydown',e=>{
      const j=({ArrowUp:(i+n-1)%n,ArrowDown:(i+1)%n,ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1})[e.key]
      if(Number.isInteger(j)){e.preventDefault();rows[j].el.focus({preventScroll:true})}
      if(e.key==='Escape')preview(chosen)
    })
    return {el,title,left,right,hasGap:!!b,pull,img,len:1}
  })
  function pressed(){rows.forEach(({el},i)=>el.setAttribute('aria-pressed',String(i===chosen)))}
  function draw(values){
    amount=values
    let y=(h-n*pitch-extra)/2
    rows.forEach(({el,title,hasGap,pull,img,len},i)=>{
      const x=values[i],height=pitch+x*extra
      const full=Math.min(.325*w,1.77*(pitch+extra)),open=full*x
      const leftGap=size*((hasGap?.165:0)*(1-x)+.113*x),rightGap=hasGap?size*.113*x:0
      el.style.transform='translateY('+y+'px)'
      el.style.height=height+'px'
      title.style.color='color-mix(in srgb,var(--accent) '+100*x+'%,var(--ink))'
      const fit=Math.min(1,.93*w/(len+leftGap+rightGap+open))
      title.style.transform='scaleX('+fit+')'
      pull.style.width=open+'px'
      pull.style.height=height*.91+'px'
      pull.style.margin='0 '+rightGap+'px 0 '+leftGap+'px'
      img.style.width=full+'px'
      img.style.transform='translate(-50%,-50%) scale('+(1+.21*(1-x))+')'
      y+=height
    })
  }
  function layout(width,height){
    w=Math.max(1,width);h=Math.max(1,height)
    pitch=Math.min(.89*h/(n+.78),.205*w);extra=Math.min(.78*pitch,h*.91-pitch*n)
    size=1.04*pitch
    looks.style.fontSize=size+'px'
    rows.forEach(r=>{r.len=Math.max(1,r.left.offsetWidth+r.right.offsetWidth)})
    draw(amount)
  }
  pressed()
  api.resize(layout)
  root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)layout(w,h)})
  function preview(i){
    if(i===shown)return
    shown=i
    const a=amount,b=one(i)
    api.tween(Math.min(525,p.duration*.17),t=>{
      const f=1-(1-t)**4
      draw(a.map((x,j)=>x+(b[j]-x)*f))
    })
  }
  api.on(looks,'pointerleave',e=>{if(e.pointerType==='mouse')preview(chosen)})
  api.on(looks,'focusout',e=>{if(!looks.contains(e.relatedTarget))preview(chosen)})
  function seek(t){
    const steps=Math.min(3,n-1),v=t*steps,k=Math.floor(v)
    const f=Math.min(1,Math.max(0,(v-k-.12)/.74)),u=f*f*(3-2*f)
    const a=(start+k)%n,b=(a+1)%n
    draw(words.map((_,i)=>+(i===a)*(1-u)+ +(i===b)*u))
    chosen=u>.5?b:a;shown=(u===0||u===1)?chosen:-1;pressed()
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
