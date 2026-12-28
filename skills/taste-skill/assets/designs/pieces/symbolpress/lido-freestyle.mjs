export const meta = {
  id:'lido-freestyle', title:'Lido freestyle', kind:'component',
  tags:['swimming','timetable','sport','identity'],
  use:'Flip through a public pool’s sessions as its swimmer takes another stroke.',
  interaction:'Tap for the next swim. Use Left and Right to turn back or forward.',
  ratio:1.75,
  defaults:{paper:'#073eb4',ink:'#f3f6e5',accent:'#8ee8ee',font:'"Archivo",Arial,sans-serif',
    text:'Lido', sessions:['Lane swim','Open swim','Family swim'], hours:['06:30 – 09:00','10:00 – 14:30','15:00 – 17:00'],duration:1290}
}
export function mount(root,p,api){
  api.css(`
    .pool{position:absolute;inset:0;display:block;width:100%;height:100%;border:0;background:none;padding:0;cursor:pointer;touch-action:manipulation}
    .pool:focus-visible{outline-offset:-6px}
    svg{width:100%;height:100%;display:block}
  `)
  const pool=api.el('button',{class:'pool',type:'button'},root)
  const svg=api.svg('svg',{'aria-hidden':'true',fill:'currentColor',preserveAspectRatio:'xMidYMid meet'},pool)
  const head=api.svg('g',{},svg)
  const word=api.svg('text',{'font-weight':'900','font-size':201,'letter-spacing':'-.087em',x:-9,y:152},head,p.text)
  const hours=api.svg('g',{},svg)
  const time=api.svg('text',{'font-size':52,'font-weight':650,'letter-spacing':'-.06em',y:98},hours)
  const name=api.svg('text',{fill:'var(--accent)','font-size':40,'font-weight':500,'letter-spacing':'-.04em',y:148},hours)
  const swimmer=api.svg('g',{},svg)
  const body=api.svg('path',{},swimmer)
  const skull=api.svg('g',{},swimmer)
  // Scalloped cap, a single lens and one continuous seal around the ear.
  api.svg('path',{d:'M-119 25 A119 119 0 1 1 118 16 L144 61 119 62 Q104 131 43 138 H-121Z'},skull)
  api.svg('path',{d:'M-119 12Q-113 -115 0 -119Q78 -120 110 -45L29 -37Q-4 -1 -26 46Q-64 71 -117 52Z',fill:'var(--accent)'},skull)
  api.svg('path',{d:'M-121 -17L67 -28Q116 -40 122 -16Q130 8 109 26Q79 43 60 11L-121 2Z',fill:'var(--paper)'},skull)
  api.svg('path',{d:'M82 -9L114 -11Q115 14 95 14Q80 13 82 -9Z'},skull)
  const arm=api.svg('path',{},swimmer)
  const wash=api.svg('g',{},svg)
  const waves=Array.from({length:18},(_,i)=>api.svg('path',{fill:i===0?'var(--paper)':i%2?'var(--ink)':'var(--accent)'},wash))
  let vw=1150,vh=660,narrow=false,tick=0,start=0,sign=1,slot=-1
  const n=Math.max(1,p.sessions?.length||0,p.hours?.length||0)
  function change(index){
    if(index===slot)return
    slot=index
    time.textContent=String(p.hours?.[slot]||'')
    name.textContent=String(p.sessions?.[slot]||'')
    time.setAttribute('font-size',Math.min(56,358/Math.max(1,time.textContent.length*.52)))
    name.setAttribute('font-size',Math.min(43,358/Math.max(1,name.textContent.length*.56)))
    pool.setAttribute('aria-label',[p.text,name.textContent,time.textContent,'Next session'].join('. '))
  }
  function show(t){
    tick=t
    const a=2*Math.PI*t,submerge=(1-Math.cos(a))*.5
    const phase=t<.5?t*2:2*t-2
    const h0=narrow?vh*.59:vh*.645
    const shift=32*Math.sin(a)
    const s=Math.min(vw/(narrow?881:1080),vh/(narrow?945:648))
    const entry=narrow?70:vw*.057
    const top=narrow?Math.max(25,h0-540*s):h0-391*s
    head.setAttribute('transform',`translate(${entry} ${top}) scale(${s})`)
    word.setAttribute('font-size',Math.min(201,(narrow?608:425)/Math.max(1,String(p.text).length*.52)))
    hours.setAttribute('transform',`translate(${narrow?entry:vw-entry-358*s} ${top+(narrow?129*s:0)+phase*31*s}) scale(${s})`)
    hours.setAttribute('opacity',1-Math.pow(Math.abs(phase),3))
    change((start+(t<.5?0:sign)+n)%n)
    swimmer.setAttribute('transform',`translate(${vw*.5+shift*s} ${h0}) scale(${s})`)
    body.setAttribute('d',`M-517 99Q-365 ${6+submerge*34} -169 ${2+submerge*10}Q-26 -21 142 30L172 175H-528Z`)
    skull.setAttribute('transform',`translate(${104+21*submerge} ${16+91*submerge}) rotate(${7+44*submerge})`)
    // The hand enters first, then the elbow. Both cross below the waterline on recovery.
    const progress=t<.52?t/.52:(t-1)/.48
    const reach=progress*Math.PI*.5,under=Math.sin(Math.PI*t)**4
    const elbowX=-58+209*Math.sin(reach),elbowY=-166+322*submerge**1.7
    const wristX=252+166*Math.sin(reach),wristY=-125+166*Math.sin(reach)+420*under
    const handX=wristX+98*Math.cos(reach*.78),handY=wristY+40+60*Math.sin(reach)
    arm.setAttribute('d',`M-340 81L${elbowX-40} ${elbowY-22}
      Q${elbowX-20} ${elbowY-57} ${elbowX+22} ${elbowY-46}
      L${wristX} ${wristY+2} Q${wristX+51} ${wristY+6} ${handX} ${handY}
      Q${handX+12} ${handY+14} ${handX-13} ${handY+12}
      L${wristX-11} ${wristY+48} L${elbowX+14} ${elbowY+54}
      L-119 112Z`)
    wash.setAttribute('transform',`translate(${vw/2} ${h0+54*s}) scale(${s})`)
    const half=vw/2/s
    waves.forEach((v,i)=>{
      const amplitude=i===0?19:15
      const pitch=183
      const offset=-(t*pitch*2)+i*2.7
      const y=i===0?0:15+(i-1)*63
      let d=''
      for(let x=-Math.ceil(half/pitch)*pitch+offset-pitch;x<half+pitch;x+=pitch){
        if(!d)d=`M${x} ${y}`
        d+=`q${pitch/4} ${-amplitude*2} ${pitch/2} 0t${pitch/2} 0`
      }
      if(i===0)d+='V2400H-'+(half+900)+'Z'
      else{
        v.setAttribute('stroke',i%2?'var(--ink)':'var(--accent)')
        v.setAttribute('stroke-width',i%2?34:27)
        v.setAttribute('fill','none')
      }
      v.setAttribute('d',d)
    })
  }
  function move(direction,publish){
    start=slot;sign=direction
    api.tween(p.duration,show)
    if(publish)root.dispatchEvent(new CustomEvent('select',{detail:{index:(start+sign+n)%n},bubbles:true,composed:true}))
  }
  api.resize((w,h)=>{
    if(w&&h){
      narrow=w/h<1.17
      vw=narrow?754:1150
      vh=Math.min(1750,Math.max(230,vw*h/w))
    }
    svg.setAttribute('viewBox',`0 0 ${vw} ${vh}`)
    show(tick)
  })
  api.on(pool,'click',()=>move(1,true))
  api.on(pool,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();move(e.key==='ArrowRight'?1:-1,true)
    }
  })
  function seek(t){start=0;sign=1;show(t)}
  return {seek,play:()=>move(1,false)}
}
