export const meta={
  id:'workshop-lockup',title:'Workshop lockup',kind:'component',ratio:1.88,
  tags:['studio','index','folding','letters','craft'],
  use:'Compact a set of workshops into an expanding line of initials with one wide photographic proof.',
  interaction:'Pull the photograph across the initials, tap a letter or use Left and Right. Enter confirms a focused workshop.',
  defaults:{paper:'#dafe45',ink:'#101503',accent:'#496018',font:'Anton,Impact,sans-serif',
    departments:['Clay','Print','Glass','Textile','Diamonds'],images:['@assembly/9','@assembly/2','@assembly/5','@assembly/3','@assembly/7'],duration:3150}
}
export function mount(root,p,api){
  const words=(Array.isArray(p.departments)&&p.departments.length?p.departments:meta.defaults.departments).map(s=>String(s).toUpperCase())
  const n=words.length,start=Math.min(1,n-1),mask=i=>words.map((_,j)=>Number(j===i))
  let active=start,goal=start,levels=mask(start),drag=null,w=1,h=1
  api.css(`
    .guild{position:absolute;inset:0;user-select:none;overflow:hidden}
    .proof{position:absolute;top:2.5cqw;left:2.5%;right:2.5%;height:calc(58% - min(2.5cqw,6cqh));overflow:hidden;touch-action:pan-y pinch-zoom;cursor:grab;background:var(--ink)}
    .proof:active{cursor:grabbing}
    .proof img{position:absolute;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .line{position:absolute;left:2.5%;right:2.5%;bottom:3%;height:37%;display:flex;align-items:stretch}
    .line button{padding:0;border:0;background:none;cursor:pointer;flex:none;position:relative;color:var(--ink);touch-action:manipulation}
    .line button:focus-visible{outline-offset:0}
    .line span{display:block;position:absolute;pointer-events:none}
    .glyphs{top:42%;left:50%;height:1em;font-size:min(32cqh,29cqw);line-height:1;text-align:left;white-space:nowrap;transform-origin:0 50%}
    .glyphs span{top:0;left:0;transform-origin:left center}
    .field{font:700 min(1.7cqw,3cqh) "Archivo",Arial,sans-serif;bottom:0;left:4%;width:92%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:-.02em}
    @container(aspect-ratio < 11/10){
      .proof{height:64%;top:3%}
      .line{height:28%}
      .glyphs{font-size:23cqh}
      .field{font-size:min(2.65cqw,2.4cqh)}
    }
  `)
  const stage=api.el('div',{class:'guild'},root)
  const proof=api.el('div',{class:'proof','aria-hidden':true},stage)
  const line=api.el('div',{class:'line',role:'group','aria-label':'Workshops'},stage)
  const groups=words.map((word,i)=>{
    const photo=api.el('img',{src:p.images?.[i%p.images?.length],alt:'',draggable:false},proof)
    const button=api.el('button',{type:'button','aria-label':word||'Workshop '+(i+1)},line)
    const type=api.el('span',{class:'glyphs','aria-hidden':true},button)
    const letters=Array.from(word||'·').slice(0,36).map(s=>api.el('span',{},type,s))
    api.el('span',{class:'field','aria-hidden':true},button,word)
    api.on(button,'focus',()=>{if(button.matches(':focus-visible'))fold(i)})
    api.on(button,'click',()=>commit(i))
    api.on(button,'keydown',e=>{
      const to=({ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1})[e.key]
      if(Number.isInteger(to)){e.preventDefault();groups[to].button.focus({preventScroll:true});commit(to)}
      if(e.key==='Escape')fold(active)
    })
    return {photo,button,type,letters,widths:[]}
  })
  function draw(state){
    levels=state
    const base=.95*w/Math.max(1,n+3.45),spare=.95*w-base*n
    let edge=0
    groups.forEach(({button,type,letters,widths,photo},i)=>{
      const q=state[i],len=base+q*spare
      button.style.width=len+'px'
      const open=widths[0]+widths.slice(1).reduce((a,b)=>a+b,0)*q
      type.style.transform='translate(-'+len*.46+'px,-50%) scaleX('+len*.92/Math.max(1,open)+')'
      type.style.color='color-mix(in srgb,var(--ink) '+q*100+'%,var(--accent))'
      let x=0
      letters.forEach((s,j)=>{
        const hinge=j?((j%2?1:-1)*Math.sin(Math.PI*q)*.12):0
        const rise=j&&j%2===0?widths[j-1]*Math.sin(Math.PI*q)*.12:0
        s.style.transform='translate('+x+'px,'+rise+'px) matrix('+(j?q:1)+','+hinge+',0,1,0,0)'
        s.style.opacity=j?Math.min(1,4*q)*(1-(j%2)*.34*(1-q)):1
        x+=widths[j]*(j?q:1)
      })
      // Adjacent image windows share a sloping edge, even when a gesture reverses.
      const next=edge+q,bend=u=>Math.sin(Math.PI*u)*.095
      const pct=v=>v*100+'%'
      const a=pct(edge+bend(edge)),b=pct(next+bend(next)),c=pct(next-bend(next)),d=pct(edge-bend(edge))
      photo.style.clipPath='polygon('+a+' 0,'+b+' 0,'+c+' 100%,'+d+' 100%)'
      photo.style.objectPosition=(50+(edge-(1-next))*20)+'% center'
      photo.style.visibility=q?'visible':'hidden'
      edge=next
    })
  }
  function size(width,height){
    w=Math.max(1,width);h=Math.max(1,height)
    groups.forEach(g=>{g.widths=g.letters.map(l=>Math.max(1,l.offsetWidth))})
    draw(levels)
  }
  function mark(i){
    active=i
    groups.forEach(({button},j)=>button.setAttribute('aria-pressed',String(i===j)))
  }
  function fold(i){
    if(i===goal)return
    goal=i
    const from=levels,to=mask(i)
    api.tween(Math.min(630,p.duration*.185),t=>{
      const f=t*t*(3-2*t)
      draw(from.map((v,j)=>v+(to[j]-v)*f))
    })
  }
  function commit(index){
    mark(index);fold(index)
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(line,'focusout',e=>{if(!line.contains(e.relatedTarget))fold(active)})
  const sample=e=>{
    const rect=proof.getBoundingClientRect()
    return Math.max(0,Math.min(n-1,(e.clientX-rect.left)*n/(rect.width||1)-.5))
  }
  api.on(proof,'pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    drag=e.pointerId;proof.setPointerCapture(drag);fold(Math.round(sample(e)))
  })
  api.on(proof,'pointermove',e=>{
    if(e.pointerId!==drag)return
    api.stop();goal=-1
    const pos=sample(e)
    draw(words.map((_,i)=>Math.max(0,1-Math.abs(i-pos))))
  })
  api.on(proof,'pointerup',e=>{if(e.pointerId===drag){drag=null;commit(Math.round(sample(e)))}})
  api.on(proof,'lostpointercapture',e=>{if(e.pointerId===drag){drag=null;fold(active)}})
  mark(start);api.resize(size)
  root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)size(w,h)})
  function seek(t){
    const v=t*Math.min(n-1,3),k=Math.floor(v),r=Math.max(0,Math.min(1,(v-k-.08)*1.48)),u=r*r*(3-2*r)
    const a=mask((start+k)%n),b=mask((start+k+1)%n)
    draw(a.map((x,j)=>x+(b[j]-x)*u))
    mark((start+k+Math.round(u))%n);goal=u===0||u===1?active:-1
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
