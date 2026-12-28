export const meta={
  id:'initial-offset',title:'Initial offset',kind:'component',ratio:1.55,
  tags:['directory','roster','typeahead','monogram','studio'],
  use:'Locate a contributor by surname while their initial locks together in strips of type.',
  interaction:'Type a surname initial, swipe the large letter, or focus a name to preview it. Arrows browse, Enter or a tap chooses.',
  defaults:{paper:'#2634ad',ink:'#f3f5ff',accent:'#ffcfab',font:'"Archivo",Arial,sans-serif',
    surnames:['Arp','Benoit','Cruz','Dahl','Freire','Ito','Klein','Long','Park'],
    given:['Léa','Remy','Oliver','Viggo','Ina','Mina','Luka','Jan','Jiho'],duration:3200}
}
export function mount(root,p,api){
  const names=(Array.isArray(p.surnames)&&p.surnames.length?p.surnames:meta.defaults.surnames).map(String)
  const n=names.length,start=Math.min(4,n-1),initial=i=>Array.from(names[i].trim().toUpperCase())[0]||'—'
  let selected=start,preview=start,drag=null,faces=Array(9).fill(start),shifts=Array(9).fill(0)
  api.css(`
    .roster{position:absolute;inset:0;user-select:none;display:flex;align-items:center;justify-content:space-between;padding:4cqh 6cqw}
    .letter{position:relative;width:49%;height:90%;cursor:grab;color:var(--accent);touch-action:pan-y pinch-zoom}
    .letter:active{cursor:grabbing}
    .strip,.strip span{position:absolute;inset:0;pointer-events:none}
    .strip{overflow:hidden}
    .strip span{font-size:120px;letter-spacing:0;font-weight:900;line-height:1;text-align:center;display:grid;place-items:center}
    .names{width:44%;height:95%;display:flex;flex-direction:column;justify-content:center;touch-action:manipulation}
    .entry{display:flex;padding:0;align-items:baseline;background:none;cursor:pointer;margin:0;flex:1;min-height:0;border:0;text-align:left;overflow:hidden}
    .entry:focus-visible{outline-offset:1px}
    .entry span{display:inline-block;letter-spacing:-.062em;line-height:1.12;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:70%}
    .entry .first{font-weight:420;font-size:.44em;letter-spacing:-.045em;margin-left:.42em;max-width:30%}
    @container(aspect-ratio < 11/10){
      .roster{display:block;padding:0}
      .letter{width:72%;height:36%;margin:5cqh auto 4cqh}
      .names{width:91%;height:51%;margin:0 auto;display:grid;grid-auto-flow:column;grid-template-columns:repeat(2,1fr);column-gap:4cqw}
      .entry{justify-content:center;align-items:center;flex-direction:column;line-height:1}
      .entry span,.entry .first{max-width:100%;margin:0}
      .entry .first{font-size:.53em}
    }
  `)
  const stage=api.el('div',{class:'roster',role:'group','aria-label':'Contributors by surname'},root)
  const sign=api.el('div',{class:'letter','aria-hidden':true},stage)
  const strips=faces.map((_,i)=>{
    const slit=api.el('div',{class:'strip'},sign)
    slit.style.clipPath='inset('+(i*100/9)+'% 0 '+((8-i)*100/9)+'% 0)'
    return api.el('span',{},slit,initial(start))
  })
  const directory=api.el('div',{class:'names'},stage)
  directory.style.gridTemplateRows='repeat('+Math.ceil(n/2)+',minmax(0,1fr))'
  const buttons=names.map((name,i)=>{
    const b=api.el('button',{class:'entry',type:'button','aria-label':(String(p.given?.[i]??'')+' '+name).trim()||'Contributor '+(i+1)},directory)
    api.el('span',{},b,name);api.el('span',{class:'first'},b,p.given?.[i])
    api.on(b,'pointerenter',e=>{if(e.pointerType==='mouse')inspect(i)})
    api.on(b,'focus',()=>inspect(i))
    api.on(b,'click',()=>commit(i))
    api.on(b,'keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return
      if(e.key==='Escape'){inspect(selected);return}
      let to=({ArrowUp:(i+n-1)%n,ArrowDown:(i+1)%n,Home:0,End:n-1})[e.key]
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        const step=root.clientWidth<root.clientHeight*1.1?Math.ceil(n/2):1
        to=(i+n+(e.key==='ArrowRight'?step:-step))%n
      }
      if(e.key.length===1&&e.key!==' '){
        for(let j=1;j<=n;j++)if(initial((i+j)%n)===e.key.toUpperCase()){to=(i+j)%n;break}
      }
      if(Number.isInteger(to)){e.preventDefault();buttons[to].focus({preventScroll:true})}
    })
    return b
  })
  const probe=api.el('canvas',{})
  const context=probe.getContext('2d')
  let scales=[]
  function size(w,h){
    const sw=sign.clientWidth,sh=sign.clientHeight
    context.font='900 120px '+p.font
    scales=names.map((_,i)=>{
      const m=context.measureText(initial(i))
      const glyphWidth=(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)||m.width||90
      const glyphHeight=(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)||86
      return {x:.91*sw/glyphWidth,y:.91*sh/glyphHeight}
    })
    const small=w<1.1*h
    directory.style.fontSize=Math.min(small?w*.091:w*.072,small?h*.325/Math.ceil(n/2):h*.77/n)+'px'
    draw(faces,shifts,preview)
  }
  function draw(ids,offsets,focus){
    faces=ids;shifts=offsets
    strips.forEach((s,i)=>{
      const text=initial(ids[i]),scale=scales[ids[i]]
      if(s.textContent!==text)s.textContent=text
      const register=(i%2?1:-1)*1.12
      s.style.transform='translateX('+(offsets[i]*100+register)+'%) scale('+scale.x+','+scale.y+')'
    })
    buttons.forEach((b,j)=>{
      b.style.color=j===focus?'var(--accent)':'var(--ink)'
      b.style.fontWeight=j===focus?760:450
    })
  }
  function travel(from,offsets,to,t){
    const visible=[],move=[]
    strips.forEach((_,i)=>{
      const r=Math.max(0,Math.min(1,(t-i*.045)/.64)),lead=r<.5
      const dir=i%2?1:-1
      visible[i]=lead?from[i]:to
      move[i]=lead?offsets[i]+(dir*1.08-offsets[i])*(2*r)**3:-dir*1.08*(2-2*r)**3
    })
    draw(visible,move,to)
  }
  function remember(i){
    selected=i;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  }
  function inspect(i){
    if(i===preview)return
    preview=i
    const a=faces,b=shifts
    api.tween(Math.min(660,p.duration*.185),t=>travel(a,b,i,t))
  }
  function commit(index){
    remember(index);inspect(index)
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(directory,'pointerleave',e=>{if(e.pointerType==='mouse')inspect(selected)})
  api.on(directory,'focusout',e=>{if(!directory.contains(e.relatedTarget))inspect(selected)})
  api.on(sign,'pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    drag={id:e.pointerId,x:e.clientX,from:selected,width:sign.getBoundingClientRect().width}
    sign.setPointerCapture(e.pointerId)
  })
  api.on(sign,'pointermove',e=>{
    if(drag?.id===e.pointerId){
      const offset=Math.round((drag.x-e.clientX)/Math.max(28,drag.width*.23))
      inspect(((drag.from+offset)%n+n)%n)
    }
  })
  api.on(sign,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    const index=Math.abs(e.clientX-drag.x)<4?(drag.from+1)%n:preview<0?selected:preview
    drag=null;commit(index)
  })
  api.on(sign,'lostpointercapture',e=>{if(drag?.id===e.pointerId){drag=null;inspect(selected)}})
  remember(start);api.resize(size)
  root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)size(root.clientWidth,root.clientHeight)})
  function seek(t){
    const stops=[start,n-1,0,Math.min(2,n-1)],f=t*3,k=Math.min(2,Math.floor(f)),u=Math.min(1,Math.max(0,(f-k-.16)/.76))
    preview=u===0?stops[k]:stops[k+1]
    travel(Array(9).fill(stops[k]),Array(9).fill(0),preview,u);remember(preview)
    if(u>0&&u<1)preview=-1
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
