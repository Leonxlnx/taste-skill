export const meta = {
  id:'solar-tremolo',title:'Solar tremolo',kind:'component',ratio:1.52,
  tags:['Sun','calligraphy','spring','lettering','filaments'],
  use:'Play a title like a bundle of strings. The drawn filaments return to two points on a photograph of a solar prominence.',
  interaction:'Pull and release the lettering to pluck it. Arrows bend the lettering, Space releases it, and Escape damps it.',
  defaults:{paper:'#460305',ink:'#ffeed7',accent:'#ffcf73',font:'Instrument Serif, Georgia, serif',
    images:['@cosmos/2'],text:'Flare',duration:3100}
}

export function mount(root,p,api){
  api.css(`
    .chord{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y;overflow:hidden}
    .chord:active{cursor:grabbing}
    .chord:focus-visible{outline:2px solid var(--ink);outline-offset:-5px}
    .solar{position:absolute;pointer-events:none;aspect-ratio:1}
    .solar img,.solar svg{position:absolute;width:100%;height:100%;inset:0;object-fit:cover}
    .solar svg{overflow:visible}
    .solar text{font-family:var(--font);font-weight:400;letter-spacing:-.043em;fill:var(--ink)}
  `)
  const scene=api.el('div',{class:'chord',role:'slider',tabindex:'0','aria-valuemin':'-100','aria-valuemax':'100','aria-label':p.text+' string tension. Space to pluck.'},root)
  const sheet=api.el('div',{class:'solar','aria-hidden':'true'},scene)
  api.el('img',{src:p.images[0],alt:'',draggable:false},sheet)
  const svg=api.svg('svg',{viewBox:'0 0 1000 1000'},sheet)
  const wires=api.svg('g',{fill:'none','stroke-linecap':'round'},svg)
  const filaments=Array.from({length:27},(_,i)=>api.svg('path',{
    stroke:i%6?'var(--accent)':'var(--ink)','stroke-width':i%6?.83:1.55,
    opacity:i%3?.48:.93},wires))
  const baseline=api.svg('path',{id:'solar-baseline',fill:'none',stroke:'none'},svg)
  const size=Math.min(185,822/Math.max(3,Array.from(p.text).length))
  const word=api.svg('text',{'font-size':size,'text-anchor':'middle'},svg)
  api.svg('textPath',{href:'#solar-baseline',startOffset:'50%',textLength:349,lengthAdjust:'spacingAndGlyphs'},word,p.text)
  const crossing=api.svg('path',{fill:'none',stroke:'var(--ink)','stroke-width':1.5,opacity:.93},svg)
  let amount=0,drag,span=1
  const clamp=x=>Math.max(-1,Math.min(1,x))
  function strum(value,ring=0){
    amount=clamp(value)
    const a=amount*99
    filaments.forEach((line,i)=>{
      const u=i/26,phase=u*Math.PI
      const x=75+u*91+32*Math.sin(phase)+a*.53
      const y=440+u*111+a+ring*61*Math.cos(phase*1.5)
      const k=146-u*68
      // The upper and lower bows share a tangent where the string turns back.
      line.setAttribute('d','M575 246 C'+(430+88*u)+' '+(75+96*u)+' '+(x-10)+' '+(y-k*2.15)+' '+x+' '+y+
        ' C'+(x+10)+' '+(y+k*2.15)+' '+(432+26*u)+' '+(752-135*u+ring*74)+' 636 493')
    })
    baseline.setAttribute('d','M43 '+(469+a*.54)+' C160 '+(566+a)+' 416 '+(489+a*.83)+' 580 410')
    crossing.setAttribute('d','M576 241 C64 '+(59-a*.26)+' 64 '+(921+a*1.21)+' 625 506')
    scene.setAttribute('aria-valuenow',Math.round(amount*100))
  }
  api.resize((w,h)=>{
    const side=Math.max(w*1.016,h*1.02)
    sheet.style.width=side+'px'
    sheet.style.top=Math.min(0,Math.max(h-side,h*.5-side*.418))+'px'
    sheet.style.left=Math.min(0,Math.max(w-side,w*.47-side*.336))+'px'
    span=Math.max(1,Math.min(w,h))
  })
  function release(){
    const force=Math.abs(amount)<.05?-.83:amount
    api.tween(p.duration*.68,u=>{
      const decay=Math.exp(-4.2*u)*(1-u)
      strum(force*Math.cos(18*u)*decay,force*Math.sin(22*u)*decay)
    })
  }
  api.on(scene,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();scene.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:amount}
  })
  api.on(scene,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    strum(drag.a+((e.clientX-drag.x)*.83+e.clientY-drag.y)/(.255*span))
  })
  api.on(scene,'pointerup',e=>{if(drag?.id===e.pointerId){drag=null;release()}})
  api.on(scene,'lostpointercapture',()=>{if(drag){drag=null;strum(0)}})
  api.on(scene,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)release();return}
    const v={ArrowRight:amount+.14,ArrowLeft:amount-.14,ArrowUp:amount-.14,ArrowDown:amount+.14,Home:-1,End:1,Escape:0}[e.key]
    if(v==null)return
    e.preventDefault();api.stop();strum(v)
  })
  function seek(t){
    if(t<.44){strum(-.94*(.5-.5*Math.cos(t*Math.PI/.44)));return}
    const u=(t-.44)/.56,decay=Math.exp(-3.85*u)*(1-u)
    strum(-.94*Math.cos(17*u)*decay,-Math.sin(22*u)*decay)
  }
  strum(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
