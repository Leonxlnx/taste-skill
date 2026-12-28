export const meta = {
  id:'opal-transom', title:'Opal transom', kind:'transition',
  tags:['glass','frost','transom','architectural'],
  use:'Open up a view from a quiet interior or connect two horizon photographs.',
  interaction:'A high strip of etched glass releases from its track. The top leaf lifts first and the heavy lower pane follows.',
  ratio:1.75, defaults:{paper:'#141e24',ink:'#536d72',accent:'#f2fffb',duration:1630}
}

export function mount(root,p,api) {
  const {from,to}=api
  api.css(`
    .reveal,.glazing{position:absolute;inset:0}
    .reveal{background:var(--paper)}
    .glazing{pointer-events:none}
    .glass{position:absolute;left:-5%;width:110%;transform-origin:50% 50%;
      background:linear-gradient(99deg,#e4fdff26,transparent 58%,#fafffa5c 59%,#fafffa21 79%,transparent 79%),
        linear-gradient(var(--ink),transparent 2.8%,#f7ffff34 9%,transparent 58%,#c6ebff45 97%,var(--accent));
      backdrop-filter:blur(.78cqmin) saturate(.62);
      box-shadow:0 2.7cqmin 3.8cqmin -2cqmin #08152175,0 .22cqmin .5cqmin #001f2b66}
    .glass::before{content:"";position:absolute;inset:0 0 auto;height:max(.46cqmin,1px);
      background:linear-gradient(90deg,var(--ink),var(--accent) 25%,var(--ink) 49%,var(--accent) 92%);
      box-shadow:0 .24cqmin .1cqmin #0c2e3677}
    .handle{position:absolute;left:71%;top:-.6cqmin;height:1.65cqmin;width:12%;border-radius:.32cqmin;
      background:linear-gradient(var(--accent),var(--ink) 38%,var(--paper) 60%,var(--ink));
      box-shadow:.25cqmin .65cqmin 1.1cqmin #09171a6b}
    .handle::before{content:"";position:absolute;inset:0;background:linear-gradient(102deg,transparent 30%,#ffffffb5,transparent 74%)}
    .opal{position:absolute;inset:0;
      background:linear-gradient(112deg,transparent 38%,var(--accent) 40%,transparent 60%);background-size:230% 100%;opacity:.28}
    .upper{height:16%;transform:translateY(-100%) scaleY(-1)}
  `)
  const reveal=api.el('div',{class:'reveal'},root)
  reveal.appendChild(to)
  const glass=api.el('div',{class:'glazing','aria-hidden':'true'},root)
  const top=api.el('div',{class:'glass upper'},glass)
  const bottom=api.el('div',{class:'glass'},glass)
  const streak=api.el('div',{class:'opal'},bottom)
  api.el('div',{class:'handle'},bottom)
  function phase(t,start,end) {
    const x=Math.max(0,Math.min(1,(t-start)/(end-start)))
    return x*x*(3-2*x)
  }

  function seek(t) {
    const lift=phase(t,.105,.615), drop=phase(t,.182,.912)
    const catchLight=phase(t,.02,.22)*(1-phase(t,.8,.99))
    const y0=23-41*lift
    const y1=23+83*drop-1.6*Math.sin(Math.PI*phase(t,.42,.71))
    const settle=phase(t,.23,1)
    top.style.top=y0+'%'
    bottom.style.top=y1+'%'
    bottom.style.height=(9+10*phase(t,.075,.46)-4*drop)+'%'
    streak.style.backgroundPosition=`${100-100*phase(t,.08,.91)}% 0`
    glass.style.opacity=catchLight
    reveal.style.clipPath=t===1?'none':`inset(${y0}% 0 ${100-y1}% 0)`
    reveal.style.opacity=phase(t,.105,.15)
    from.style.transform=t===0?'none':`translateY(${3.4*drop}%) scale(${1+.076*drop})`
    to.style.transform=t===1?'none':`translateY(${-8*(1-settle)}%) scale(${1+.17*(1-settle)})`
    to.style.filter=t===1?'none':`brightness(${1+.22*(1-settle)})`
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    from.inert=t>=.48
    to.inert=t<.48
    from.style.pointerEvents=from.inert?'none':'auto'
    reveal.style.pointerEvents=to.inert?'none':'auto'
    from.style.opacity=t===1?0:1
    to.style.opacity=t===0?0:1
  }

  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
