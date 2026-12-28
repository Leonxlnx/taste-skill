export const meta = {
  id:'sunbreak-louvres', title:'Sunbreak louvres', kind:'transition',
  tags:['blades','shutter','perspective'],
  use:'Rotate a travelling band of architectural sunshades over two landscape views.',
  interaction:'Scrub to tilt each blade from edge-on through its closed position.',
  ratio:1.75, defaults:{paper:'#9ba3a0',ink:'#18211f',accent:'#faf4db',duration:1460}
}

export function mount(root,p,api){
  const {from,to}=api
  api.css(`
    .fin,.fin-cast{position:absolute;left:-9%;width:118%;pointer-events:none}
    .fin-cast{background:var(--ink);filter:blur(.77cqmin);z-index:2}
    .fin{z-index:3;transform-origin:center;
      background:linear-gradient(to bottom,var(--light) 0%,var(--tone) 8%,
        var(--tone) 75%,var(--dark) 98%,var(--ink));
      box-shadow:inset 0 1px color-mix(in srgb,white 55%,transparent)}
  `)
  from.style.zIndex='1'
  to.style.zIndex='0'
  const count=9
  const bank=Array.from({length:count},(_,i)=>{
    const part=kind=>api.el('div',{class:kind,'aria-hidden':'true',
      style:`top:calc(${i*100/count}% - 1px);height:calc(${100/count}% + 2px)`},root)
    return [part('fin'),part('fin-cast')]
  })
  const mix=(color,amount)=>`color-mix(in srgb,var(--${color}) ${amount.toFixed(2)}%,var(--paper))`
  function seek(t){
    from.inert=t>=.5
    to.inert=t<.5
    from.style.visibility=t>=1?'hidden':'visible'
    to.style.visibility=t<=0?'hidden':'visible'
    let edge=0
    bank.forEach(([fin,cast],i)=>{
      const local=(t-.6*i/(count-1))/.4
      if(local>=.5)edge=i+1
      fin.hidden=cast.hidden=local<=0||local>=1
      if(fin.hidden)return
      const phase=local*local*(3-2*local)
      const angle=(phase-.5)*Math.PI
      const tilt=Math.sin(angle)
      const reveal=Math.cos(angle)
      const tone=tilt<0?mix('ink',-72*tilt):mix('accent',tilt*74)
      fin.style.setProperty('--tone',tone)
      fin.style.setProperty('--light',mix('accent',53+38*tilt))
      fin.style.setProperty('--dark',mix('ink',50-34*tilt))
      fin.style.transform=`perspective(145cqh) rotateX(${angle}rad)`
      cast.style.transform=`translateY(${reveal*17}%) scaleY(${reveal*1.12})`
      cast.style.opacity=String(reveal*.39)
    })
    // Only exchange each row when a flat opaque blade spans its entire height.
    from.style.clipPath=(t<=0||t>=1)?'none':`inset(${100*edge/count}% 0 0 0)`
  }
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
