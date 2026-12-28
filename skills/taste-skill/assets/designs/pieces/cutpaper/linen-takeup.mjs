export const meta = {
  id:'linen-takeup', title:'Linen take-up', kind:'transition',
  tags:['blind','roller','fabric'],
  use:'Wind a textile sample onto its roller to expose the next swatch.',
  interaction:'Scrub to lift the blind and watch the winding radius increase.',
  ratio:1.32, defaults:{paper:'#e1dac6',ink:'#28251f',accent:'#fffdf8',duration:1370}
}

export function mount(root,p,api){
  const {from,to}=api
  api.css(`
    .spool,.spool i,.pull-shade{position:absolute;left:0;right:0;pointer-events:none}
    .spool{z-index:3;top:0;overflow:hidden;background-color:var(--paper);
      background-image:linear-gradient(to bottom,
        color-mix(in srgb,var(--ink) 70%,transparent) 0%,transparent 16%,
        color-mix(in srgb,var(--accent) 78%,transparent) 32%,transparent 48%,
        color-mix(in srgb,var(--ink) 17%,transparent) 68%,
        color-mix(in srgb,var(--ink) 75%,transparent) 95%,
        color-mix(in srgb,var(--ink) 55%,transparent)),
        repeating-linear-gradient(90deg,transparent 0 1.4px,
        color-mix(in srgb,var(--ink) 12%,transparent) 1.5px 2px)}
    .spool i{height:1px;background:var(--ink);box-shadow:0 1px var(--accent)}
    .pull-shade{top:0;z-index:2;background:linear-gradient(to bottom,transparent 0%,
      color-mix(in srgb,var(--ink) 25%,transparent) 20%,
      color-mix(in srgb,var(--ink) 46%,transparent) 46%,
      color-mix(in srgb,var(--ink) 15%,transparent) 64%,transparent 100%)}
  `)
  from.style.zIndex='1'
  to.style.zIndex='0'
  const shade=api.el('div',{class:'pull-shade','aria-hidden':'true'},root)
  const roll=api.el('div',{class:'spool','aria-hidden':'true'},root)
  const hem=api.el('i',{},roll)
  let h=1,size=1,time=0
  function seek(t){
    from.inert=t>=.5
    to.inert=t<.5
    time=Math.max(0,Math.min(1,t))
    from.style.visibility=time===1?'hidden':'visible'
    to.style.visibility=time===0?'hidden':'visible'
    roll.hidden=shade.hidden=time===0||time===1
    if(roll.hidden){
      from.style.clipPath='none'
      return
    }
    const u=time*time*(3-2*time)
    const core=.022*size
    const end=.054*size
    const r=Math.sqrt(core*core+(end*end-core*core)*u)
    const center=(1-u)*(h+core*3.1)-u*end*4.8
    const cut=Math.min(h,Math.max(0,h-center))
    from.style.clipPath=`inset(0 0 ${cut}px 0)`
    roll.style.height=2*r+'px'
    roll.style.transform=`translateY(${center-r}px)`
    shade.style.height=6.9*r+'px'
    shade.style.transform=`translateY(${center-2.5*r}px)`
    // Integrating travel divided by radius makes the hem slow as linen builds.
    const angle=2*(h+core*3.1+end*4.8)*u/(r+core)
    hem.style.top=(50+49*Math.sin(angle))+'%'
    hem.style.opacity=(.28*Math.max(0,Math.cos(angle))).toFixed(3)
  }
  api.resize((width,height)=>{
    h=Math.max(1,height)
    size=Math.min(h,Math.max(1,width))
    seek(time)
  })
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
