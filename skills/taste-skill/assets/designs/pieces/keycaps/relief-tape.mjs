export const meta={
  id:'relief-tape',title:'Relief tape',kind:'component',ratio:1.9,
  tags:['label maker','embossing','selector','pull'],
  use:'Rotate through project labels by pulling a freshly embossed strip from a desktop label maker.',
  interaction:'Pull to the right or activate the strip with Enter or Space to cut and feed the next label.',
  defaults:{paper:'#d7d4cb',ink:'#171818',accent:'#186656',font:'Space Mono, monospace',labels:['LETTERING','IDENTITY','PACKAGING','PRINT'],duration:1420}
}
export function mount(root,p,api){
  api.css(`
  .press{position:absolute;left:50%;top:50%;width:720px;height:370px;transform-origin:center;user-select:none;touch-action:pan-y;cursor:grab;background:transparent;border:0;padding:0;outline:none}
  .press:active{cursor:grabbing}
  .press:focus-visible .lever{outline:3px solid #fff;outline-offset:6px}
  .assembly{position:absolute;inset:0;transform:rotate(-8deg)}
  .machine{position:absolute;top:66px;right:487px;width:1350px;height:239px;border-radius:0 40px 47px 0;background:var(--accent);box-shadow:inset 0 3px 4px #fff5,inset 0 -12px 0 #0002,inset 0 -17px 7px #0001,0 6px 1px #0006,1px 14px 14px #0003,0 25px 31px #030f0e3d}
  .machine:before{content:'';position:absolute;inset:10px 12px 23px 0;border-radius:0 31px 36px 0;background:linear-gradient(180deg,#ffffff14,#00000005 86%,#0002 97%);box-shadow:inset 0 -2px 2px #fff4,inset -2px 1px 4px #0007}
  .machine:after{content:'';position:absolute;top:38px;right:147px;width:270px;height:136px;border-radius:0 11px 11px 0;background:repeating-linear-gradient(#0003 0 2px,#ffffff1f 3px 5px,transparent 6px 14px)}
  .throat{position:absolute;right:-5px;top:40px;width:98px;height:148px;border-radius:21px 0 0 21px;background:linear-gradient(#191b1a,#3a3937 8%,#151514 13% 87%,#111211 94%,#474948 96%,#1a1b1a);box-shadow:-1px 1px 2px #fff6,inset 3px 4px 5px #000}
  .strip{position:absolute;left:201px;top:136px;height:91px;width:454px;background:var(--ink);border-radius:1px 3px 3px 1px;display:grid;place-items:center;transform-origin:left center;box-shadow:0 1px 0 #000d,0 5px 6px #0003,0 14px 27px #1e14132e,inset 0 2px 2px #fffa,inset 0 -1px 1px #000;white-space:nowrap;overflow:hidden}
  .strip:after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,#0009 2%,transparent 15%,#fff1 42%,#fff0 60%,#fff1 82%,#0002 99%),linear-gradient(to bottom,#fff1,transparent 28% 80%,#fff1 93%,#0004)}
  .strip b{font:700 49px/1 var(--font);letter-spacing:5px;color:#f7f5eb;text-shadow:0 -1px 2px white,2px 3px 1px #a5a49d,2px 5px 3px #000,0 0 9px #fff3;white-space:nowrap;max-width:388px;overflow:hidden;text-overflow:ellipsis;padding:7px 4px 11px 28px}
  .jaw{position:absolute;left:119px;top:95px;width:93px;height:167px;border-radius:18px 4px 4px 18px;background:linear-gradient(90deg,#353533,#f2f1e8 6%,#676667 12%,#9f9e9d 27%,#dfded6 77%,#999991 89%,#fcfcf6 98%);box-shadow:inset 0 -3px 2px #1117,inset 0 2px 1px #fff9,2px 5px 7px #0006}
  .jaw:before,.jaw:after{content:'';position:absolute;left:19px;width:17px;height:17px;border-radius:100%;background:linear-gradient(45deg,#3b3b38,#eeede7 40%,#30312f 42% 56%,#dedbd9 57%,#454746);box-shadow:0 -1px 2px #000b,0 1px 2px #fffe}
  .jaw:before{top:12px}.jaw:after{bottom:12px;transform:rotate(65deg)}
  .jaw svg{position:absolute;top:33px;left:91px;width:14px;height:101px;overflow:visible}
  .lever{position:absolute;left:108px;top:142px;width:93px;height:76px;background:var(--accent);border-radius:12px;box-shadow:inset 1px 2px 3px #fff6,inset -3px -4px 5px #0004,0 5px 2px #0009,0 9px 10px #0005}
  .lever:after{content:'';position:absolute;inset:11px 17px;border-radius:3px;background:repeating-linear-gradient(to right,#0003 0 2px,#fff3 2px 4px,transparent 5px 9px)}
  `)
  const labels=Array.isArray(p.labels)&&p.labels.length?p.labels.map(String):['PRINT']
  const button=api.el('button',{class:'press',type:'button'},root)
  const scene=api.el('div',{class:'assembly','aria-hidden':'true'},button)
  const body=api.el('div',{class:'machine'},scene)
  api.el('div',{class:'throat'},body)
  const fresh=api.el('div',{class:'strip new'},scene)
  const old=api.el('div',{class:'strip'},scene)
  const a=api.el('b',{},old),b=api.el('b',{},fresh)
  const jaw=api.el('div',{class:'jaw'},scene)
  const teeth=api.svg('svg',{viewBox:'0 0 14 101'},jaw)
  api.svg('path',{d:'M0 0'+'l10 5 -10 5'.repeat(10)+'Z',fill:'#b1b1ac',stroke:'#666764','stroke-width':.85},teeth)
  const lever=api.el('div',{class:'lever'},scene)
  let index=0,held=null
  const clamp=x=>Math.min(1,Math.max(0,x))
  function label(node,i){
    const text=labels[i]
    node.textContent=text
    node.style.fontSize=Math.min(49,480/Math.max(1,text.length))+'px'
    node.style.letterSpacing=text.length>10?'1px':'5px'
  }
  function prepare(i){
    label(a,i)
    label(b,(i+1)%labels.length)
    button.setAttribute('aria-label',labels[i]+'. Pull to print '+labels[(i+1)%labels.length])
  }
  function pose(t){
    const cut=Math.sin(Math.PI*clamp((t-.05)/.33))
    const pull=clamp(t/.29),out=clamp((t-.26)/.41)
    const feed=clamp((t-.49)/.51)
    jaw.style.transform='translateX('+(cut*8)+'px)'
    lever.style.transform='translate('+(5*cut)+'px,'+(5*cut)+'px) scale('+(1-.04*cut)+')'
    old.style.transform='translate('+(pull*49+out*out*910)+'px,'+(-40*out)+'px) rotate('+(-12*out)+'deg)'
    old.style.opacity=String(1-clamp((out-.64)/.36))
    const exposed=1-(1-feed)**2
    fresh.style.clipPath=exposed===1?'none':'inset(0 '+(100-100*exposed)+'% 0 0)'
    b.style.transform='translateX('+(-454*(1-exposed))+'px)'
  }
  function complete(){
    index=(index+1)%labels.length
    prepare(index)
    pose(0)
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function print(from=0){
    prepare(index)
    api.tween((1-from)*p.duration,t=>{
      pose(from+(1-from)*t)
      if(t===1)complete()
    })
  }
  api.on(button,'pointerdown',e=>{
    if(e.button!==0||held)return
    api.stop()
    prepare(index)
    pose(0)
    held={id:e.pointerId,x:e.clientX,t:0}
    button.setPointerCapture(e.pointerId)
  })
  api.on(button,'pointermove',e=>{
    if(e.pointerId!==held?.id)return
    held.t=.3*clamp((e.clientX-held.x)*720/button.getBoundingClientRect().width/105)
    pose(held.t)
  })
  api.on(button,'pointercancel',()=>{held=null;pose(0)})
  api.on(button,'pointerup',e=>{
    if(e.pointerId!==held?.id)return
    const t=held.t
    held=null
    print(t)
  })
  api.on(button,'click',e=>{if(e.detail===0)print()})
  function seek(t){
    index=t===1?1%labels.length:0
    prepare(0)
    pose(t)
    if(t===1)button.setAttribute('aria-label',labels[index]+'. Pull to print '+labels[(index+1)%labels.length])
  }
  api.resize((w,h)=>button.style.transform='translate(-50%,-50%) scale('+Math.min(w/720,h/370)+')')
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
