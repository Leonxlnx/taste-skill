export const meta={
  id:'wave-throw',title:'Wave throw',kind:'component',ratio:2.08,
  tags:['crossfade','synthesizer','mix','slider'],
  use:'Blend two oscillator shapes with a studio crossfader and see the resulting waveform.',
  interaction:'Slide the ribbed handle or tap a graduation. Arrows adjust the mix and Home or End isolates a source.',
  defaults:{paper:'#184489',ink:'#f3f6f7',accent:'#c3f871',font:'Space Grotesk, sans-serif',blend:36,duration:2240}
}
export function mount(root,p,api){
  api.css(`
  .throw{position:absolute;left:50%;top:50%;width:740px;height:340px;user-select:none;touch-action:pan-y;cursor:ew-resize}
  .throw:focus-visible{outline:none}
  .throw:focus-visible .slot{outline:2px solid var(--accent);outline-offset:6px}
  .throw svg{position:absolute;inset:0;display:block;width:100%;height:100%;overflow:visible}
  .slot{position:absolute;left:75px;top:218px;width:590px;height:23px;background:#111216;border:3px solid #0e0f14;border-radius:20px;box-shadow:inset 0 6px 6px #000b,0 1px 2px #fff9,0 -1px 2px #0009}
  .slot:before{content:'';position:absolute;inset:7px 0 3px;background:linear-gradient(to bottom,#363739,#15161a)}
  .cap{position:absolute;left:43px;top:160px;width:98px;height:140px;border-radius:14px;cursor:grab;
    background:linear-gradient(90deg,#181817,#8c8d90 5%,#535356 9%,#a7a9ac 19%,#535558 54%,#363639 88%,#17181b 98%);
    box-shadow:inset 0 -3px 2px #0007,0 3px 1px #0008,2px 6px 7px #0009,11px 22px 26px #05081060}
  .cap:active{cursor:grabbing}
  .grip{position:absolute;inset:-4px 1px 10px;border-radius:12px;background:linear-gradient(90deg,#bab9b4,#f8f8f7 6%,#a4a5a1 10%,#f0eeea 13%,#a2a3a0 33%,#c9cac9 61%,#fff 86%,#7c7d7a 91%,#d1d1ce 96%,#707372 100%);box-shadow:inset 0 2px 2px #fff,inset 0 -2px 3px #36393980}
  .grip:before{content:'';position:absolute;inset:7px 12px;border-radius:6px;background:repeating-linear-gradient(90deg,transparent 0 4px,#14151566 5px 6px,#fffc 6px 8px);box-shadow:0 1px 1px #fff8}
  .grip:after{content:'';position:absolute;inset:-2px 45px;background:#1a1b1c;box-shadow:1px 0 1px #fff7}
  .mouth{position:absolute;top:50px;left:9px;right:9px;height:40px;border-radius:6px;background:linear-gradient(#141518 0%,#37393b 18%,#16171a 62%,#242528);box-shadow:inset 0 2px 2px #000,0 1px 1px #fffd}
  .mouth:after{position:absolute;content:'';inset:0 37px;background:var(--accent)}
  `)
  const board=api.el('div',{class:'throw',role:'slider',tabindex:0,'aria-label':'Crossfade','aria-valuemin':0,'aria-valuemax':100},root)
  const s=api.svg,svg=s('svg',{viewBox:'0 0 740 340','aria-hidden':'true'},board)
  const line=(x,y,x2,y2,stroke,w,opacity)=>s('line',{x1:x,y1:y,x2,y2,stroke,'stroke-width':w,opacity},svg)
  for(let i=0;i<41;i++){
    const x=92+556*i/40
    line(x,188,x,i%10===0?153:i%5===0?165:177,'var(--ink)',i%10===0?2.2:1.6,i%5===0?.92:.65)
    line(x,266,x,i%10===0?296:i%5===0?286:276,'var(--ink)',i%10===0?2.2:1.6,i%5===0?.92:.65)
    if(i%2===0)line(x,40,x,130,'var(--ink)',1,.20)
  }
  for(const y of [41,63,85,107,129])line(92,y,648,y,'var(--ink)',1,y===85?.42:.17)
  const signal=s('path',{fill:'none',stroke:'var(--accent)','stroke-width':3.7,'stroke-linecap':'round','stroke-linejoin':'round'},svg)
  ;['A','B'].forEach((text,i)=>{
    const x=22+i*696
    s('text',{x,y:240,'text-anchor':'middle','font-weight':700,'font-size':28,fill:'var(--ink)'},svg,text)
    s('path',{d:i?'M680 95V75H701V95H722V75':'M18 85Q28 56 39 85T60 85',fill:'none',stroke:'var(--ink)','stroke-width':2.8},svg)
  })
  const slot=api.el('div',{class:'slot','aria-hidden':'true'},board)
  const knob=api.el('div',{class:'cap','aria-hidden':'true'},board)
  api.el('div',{class:'grip'},knob)
  api.el('div',{class:'mouth'},knob)
  const points=Array.from({length:481},(_,i)=>{
    const wave=Math.sin(i*Math.PI/60)
    return [92+i*556/480,wave,Math.tanh(12*wave)]
  })
  const bound=v=>Math.max(0,Math.min(100,Number(v)||0))
  const initial=bound(p.blend)
  let mix,id=null
  function set(v){
    mix=bound(v)
    const b=mix/100
    knob.style.transform='translateX('+(556*b)+'px)'
    signal.setAttribute('d',points.map(([x,a,c],i)=>(i?'L':'M')+x.toFixed(2)+' '+(85-38*((1-b)*a+b*c)).toFixed(2)).join(''))
    board.setAttribute('aria-valuenow',Math.round(mix))
    board.setAttribute('aria-valuetext',Math.round(100-mix)+'% sine, '+Math.round(mix)+'% square')
  }
  function report(){
    root.dispatchEvent(new CustomEvent('select',{detail:{index:Math.round(mix)},bubbles:true,composed:true}))
  }
  function slide(e){
    const r=slot.getBoundingClientRect()
    set(Math.round(((e.clientX-r.left)/r.width*590-17)*100/556))
  }
  api.on(board,'pointerdown',e=>{
    if(e.button!==0||id!==null)return
    api.stop()
    id=e.pointerId
    board.setPointerCapture(id)
    slide(e)
  })
  api.on(board,'pointermove',e=>{if(id===e.pointerId)slide(e)})
  api.on(board,'lostpointercapture',e=>{if(id===e.pointerId){id=null;report()}})
  api.on(board,'keydown',e=>{
    const v={Home:0,End:100,ArrowLeft:mix-1,ArrowRight:mix+1,ArrowUp:mix+1,ArrowDown:mix-1,PageUp:mix+10,PageDown:mix-10}[e.key]
    if(v==null)return
    e.preventDefault()
    api.stop()
    set(Math.round(v))
    report()
  })
  function seek(t){
    const f=t<.51?t/.51:(t-.51)/.49
    const u=f*f*(3-2*f)
    set(t<.51?initial+(100-initial)*u:100-89*u)
  }
  api.resize((w,h)=>board.style.transform='translate(-50%,-50%) scale('+Math.min(w/740,h/340)+')')
  set(initial)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
