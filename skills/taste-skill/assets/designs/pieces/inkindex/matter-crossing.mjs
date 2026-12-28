export const meta={
  id:'matter-crossing',title:'Matter crossing',kind:'component',ratio:1.55,
  tags:['acrostic','materials','typography','samples','navigation'],
  use:'Index material samples by their crossing letters. The shared horizontal line can spell a collection name.',
  interaction:'Move across the columns, focus a material or tap to pin its swatch. Left and Right move along the shared line.',
  defaults:{paper:'#f3d9dc',ink:'#48152a',accent:'#bd003c',font:'"Archivo",Arial,sans-serif',
    word:'Matter',materials:['Aluminum','Paper','Cotton','Stone','Metal','Grain'],
    images:['@material/1','@material/3','@material/4','@material/6','@material/8','@material/9'],duration:3620}
}
export function mount(root,p,api){
  const words=(Array.isArray(p.materials)&&p.materials.length?p.materials:meta.defaults.materials).map(s=>String(s).trim().toUpperCase())
  const n=words.length,start=Math.min(3,n-1),spine=Array.from(String(p.word??'').toUpperCase())
  const one=i=>words.map((_,j)=>Number(j===i))
  const columns=words.map((word,i)=>{
    const letters=Array.from(word||'–').slice(0,22)
    const center=Math.floor((letters.length-1)/2)
    const matches=letters.map((c,k)=>k).filter(k=>letters[k]===spine[i]).sort((a,b)=>Math.abs(a-center)-Math.abs(b-center))
    return {letters,pivot:matches[0]??center}
  })
  const before=Math.max(...columns.map(c=>c.pivot)),after=Math.max(...columns.map(c=>c.letters.length-c.pivot-1))
  let chosen=start,shown=start,state=one(start),w=1,h=1
  api.css(`
    .matrix{position:absolute;inset:0;display:flex;align-items:stretch;justify-content:center;user-select:none;touch-action:manipulation}
    .matrix button{position:relative;display:block;padding:0;background:none;border:0;cursor:pointer;flex:none}
    .matrix button:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
    .sample{position:absolute;top:4%;bottom:4%;left:50%;overflow:hidden;pointer-events:none;transform:translateX(-50%);background:var(--ink)}
    .sample img{position:absolute;top:0;left:50%;height:100%;object-fit:cover;opacity:.57;filter:saturate(.83)}
    .letter-cell{position:absolute;left:0;display:flex;align-items:center;justify-content:center;line-height:1;width:100%;pointer-events:none}
    .axis{font-weight:860;letter-spacing:-.04em;padding-right:.04em}
    .axis:before,.axis:after{content:"";position:absolute;top:50%;height:1px;background:var(--accent);width:15%}
    .axis:before{left:0}.axis:after{right:0}
  `)
  const matrix=api.el('div',{class:'matrix',role:'group','aria-label':String(p.word||'Materials')},root)
  const cells=columns.map(({letters,pivot},i)=>{
    const button=api.el('button',{type:'button','aria-label':words[i]||'Sample '+(i+1)},matrix)
    const sample=api.el('span',{class:'sample','aria-hidden':true},button)
    const photo=api.el('img',{src:p.images?.[i%p.images?.length],alt:'',draggable:false},sample)
    const glyphs=letters.map((letter,j)=>api.el('span',{class:j===pivot?'letter-cell axis':'letter-cell','aria-hidden':true},button,letter))
    api.on(button,'pointerenter',e=>{if(e.pointerType==='mouse')show(i)})
    api.on(button,'focus',()=>show(i))
    api.on(button,'click',()=>{
      choose(i);show(i)
      root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
    })
    api.on(button,'keydown',e=>{
      const to=({ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1})[e.key]
      if(Number.isInteger(to)){e.preventDefault();cells[to].button.focus({preventScroll:true})}
      if(e.key==='Escape')show(chosen)
    })
    return {button,sample,photo,glyphs,pivot}
  })
  function draw(values){
    state=values
    const slot=.917*w/(n+1.23),bonus=slot*1.23
    const unit=Math.min(.87*h/(before+after+1.72),slot*1.18),major=unit*1.72
    const center=(h+(before-after)*unit)/2
    cells.forEach(({button,sample,photo,glyphs,pivot},i)=>{
      const q=values[i],width=slot+bonus*q
      button.style.width=width+'px'
      const aperture=(slot+bonus)*q
      sample.style.width=aperture+'px'
      photo.style.width=(slot+bonus)+'px'
      photo.style.transform='translateX(-50%) scale('+(1+.26*(1-q))+')'
      glyphs.forEach((g,j)=>{
        const crossing=j===pivot,d=j-pivot
        const height=crossing?major:unit,y=center+Math.sign(d)*(major+unit)/2+(d-Math.sign(d))*unit
        const size=crossing?Math.min(width*.87,major*.95):Math.min(slot*.71,unit*(.75+.16*q))
        const color=crossing?'var(--accent)':'var(--ink)'
        g.style.color='color-mix(in srgb,var(--paper) '+q*100+'%,'+color+')'
        g.style.fontSize=size+'px';g.style.height=height+'px'
        g.style.transform='translateY('+(y-height/2)+'px)'
        if(!crossing)g.style.fontWeight=430+q*340
        g.style.textShadow=q>.3?'0 1px 5px #14000e70':'none'
      })
    })
  }
  function choose(i){
    chosen=i;cells.forEach(({button},j)=>button.setAttribute('aria-pressed',String(i===j)))
  }
  function show(i){
    if(i===shown)return
    shown=i
    const a=state,b=one(i)
    api.tween(Math.min(600,p.duration*.15),t=>{
      const f=1-(1-t)**3
      draw(a.map((x,j)=>x+(b[j]-x)*f))
    })
  }
  api.on(matrix,'pointerleave',e=>{if(e.pointerType==='mouse')show(chosen)})
  api.on(matrix,'focusout',e=>{if(!matrix.contains(e.relatedTarget))show(chosen)})
  choose(start);api.resize((width,height)=>{w=Math.max(1,width);h=Math.max(1,height);draw(state)})
  function seek(t){
    const stops=[start,0,n-1,Math.min(2,n-1)],f=t*3,k=Math.min(2,Math.floor(f)),v=Math.min(1,Math.max(0,(f-k-.13)*1.4)),u=v*v*(3-2*v)
    const a=one(stops[k]),b=one(stops[k+1])
    draw(a.map((x,j)=>x+(b[j]-x)*u));choose(stops[k+Math.round(u)])
    shown=u===0||u===1?chosen:-1
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
