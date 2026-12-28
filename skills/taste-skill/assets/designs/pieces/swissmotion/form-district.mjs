export const meta = {
  id:'form-district',title:'Form district',kind:'component',ratio:1.75,
  tags:['identity','navigation','lettering','museum'],
  use:'Select a discipline at a multidisciplinary arts venue through a flexible FORM wordmark.',
  interaction:'Choose any letter, or move through the four departments with the arrow keys.',
  defaults:{paper:'#fff13f',ink:'#101014',accent:'#193dd9',font:'Archivo, Arial, sans-serif',labels:['Film','Objects','Reading','Music'],duration:740}
}

export function mount(root,p,api) {
  api.css(`
    .form{position:absolute;inset:5.5% 3.8%;display:block}
    .department{position:absolute;display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start;font-weight:700;letter-spacing:-.05em;line-height:1;text-align:left;overflow:visible;background:none;border:0;padding:0;cursor:pointer}
    .department svg{width:100%;display:block;overflow:visible;flex:1;min-height:0}
    .department span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;width:100%;padding-bottom:.04em}
    .department:is(:focus-visible,:hover) span{text-decoration:underline;text-underline-offset:.09em}
    .department:focus-visible{outline-offset:2px;z-index:1}
  `)
  const tray=api.el('div',{class:'form',role:'group','aria-label':'FORM'},root)
  const letters=[...'FORM'].map((initial,i)=>{
    const title=p.labels?.[i]||meta.defaults.labels[i]
    const button=api.el('button',{class:'department',type:'button','aria-label':title},tray)
    const graphic=api.svg('svg',{preserveAspectRatio:'none','aria-hidden':'true'},button)
    const path=api.svg('path',{fill:'currentColor','fill-rule':'evenodd'},graphic)
    api.el('span',{},button,title)
    api.on(button,'click',()=>select(i))
    api.on(button,'keydown',e=>{
      const index={ArrowLeft:(i+3)%4,ArrowUp:(i+3)%4,ArrowRight:(i+1)%4,ArrowDown:(i+1)%4,Home:0,End:3}[e.key]
      if(index==null)return
      e.preventDefault()
      letters[index].button.focus({preventScroll:true})
      select(index)
    })
    return {button,graphic,path,initial}
  })
  // Each skeleton is re-cut at its actual width to retain the stems and counters.
  function glyph(c,w,h) {
    const s=Math.min(.325*w,h*.214),b=Math.min(h*.213,1.3*s)
    if(c==='F')return `M0 0H${w}V${b}H${s}V${.42*h}H${w*.86}V${.42*h+b}H${s}V${h}H0Z`
    if(c==='O'){
      const bowl=(x,y)=>{
        const a=w/2-x,d=h/2-y
        return `M${w/2} ${y}C${x+.28*a} ${y} ${x} ${y+.32*d} ${x} ${h/2}S${x+.28*a} ${h-y} ${w/2} ${h-y}S${w-x} ${h-y-.32*d} ${w-x} ${h/2}S${w-x-.28*a} ${y} ${w/2} ${y}Z`
      }
      return bowl(0,0)+bowl(s,b*.96)
    }
    if(c==='R'){
      const k=.54*w,t=.628*h,u=.317*h
      return `M0 0H${k}Q${w} 0 ${w} ${u}Q${w} ${.54*h} ${.763*w} ${.595*h}L${w} ${h}H${w-s*1.1}L${k-.15*s} ${t}H${s}V${h}H0Z M${s} ${b*.88}H${k}Q${w-s*.95} ${b*.88} ${w-s*.95} ${u}T${k} ${t-b*.84}H${s}Z`
    }
    const a=Math.min(s*.77,w*.205)
    return `M0 0H${a*1.56}L${w/2} ${.543*h}L${w-a*1.56} 0H${w}V${h}H${w-a}V${h*.43}L${w*.587} ${h}H${.413*w}L${a} ${.43*h}V${h}H0Z`
  }
  let weights=[1,0,0,0],selected=0,W=1,H=1
  function draw(values) {
    weights=values
    const wrap=W<H*.91
    const gap=Math.min(W*.009,H*.017),height=wrap?H*.467:H
    const size=Math.min(height*.092,W*(wrap?.071:.038))
    const rise=Math.min(height*.045,W*.026),cap=Math.max(1,height-rise-size*1.04)
    let x=0
    letters.forEach(({button,initial,graphic,path},i)=>{
      if(wrap&&i===2)x=0
      const share=wrap?.5+(values[i]-values[i^1])*.131:([.165,.192,.191,.212][i]+.24*values[i])
      const w=Math.max(1,(W-(wrap?1:3)*gap)*share)
      Object.assign(button.style,{width:w+'px',height:height+'px',left:x+'px',top:wrap&&i>=2?(H-height)+'px':'0',fontSize:size+'px',gap:rise+'px',color:`color-mix(in srgb,var(--ink),var(--accent) ${values[i]*100}%)`})
      graphic.setAttribute('viewBox',`0 0 ${w} ${cap}`)
      path.setAttribute('d',glyph(initial,w,cap))
      x+=w+gap
    })
  }
  function mark(i) {
    if(selected===i&&letters[i].button.hasAttribute('aria-pressed'))return
    selected=i
    letters.forEach(({button},n)=>button.setAttribute('aria-pressed',String(i===n)))
  }
  function eased(t){return t*t*t*(10+t*(-15+6*t))}
  function select(index){
    const from=weights
    mark(index)
    api.tween(p.duration*.68,t=>draw(from.map((v,i)=>v+(+(index===i)-v)*eased(t))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function seek(t){
    const k=Math.min(2,Math.floor(t*3)),f=eased(t*3-k)
    mark(k+(f>=.5?1:0))
    draw(letters.map((_,i)=>i===k?1-f:i===k+1?f:0))
  }
  mark(0)
  api.resize((w,h)=>{W=w*.924;H=h*.89;draw(weights)})
  return {seek,play(){api.tween(p.duration*2.15,seek)}}
}
