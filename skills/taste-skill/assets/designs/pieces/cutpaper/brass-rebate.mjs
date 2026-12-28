export const meta = {
  id:'brass-rebate', title:'Brass rebate', kind:'transition',
  tags:['doors','metal','architecture'],
  use:'Close two offset metal pocket doors between interior views.',
  interaction:'Scrub to meet the brass edges and release the smaller door first.',
  ratio:1.75, defaults:{paper:'#42504d',ink:'#101919',accent:'#c9ae76',duration:1530}
}

export function mount(root,p,api){
  const {from,to}=api
  api.css(`
    .door-leaf{position:absolute;top:0;bottom:0;z-index:2;pointer-events:none;
      background-color:var(--paper);box-shadow:0 0 2.4cqmin .4cqmin color-mix(in srgb,var(--ink) 49%,transparent);
      background-image:linear-gradient(111deg,
        color-mix(in srgb,var(--ink) 34%,transparent),
        transparent 34%,color-mix(in srgb,white 9%,transparent) 55%,
        transparent 68%,color-mix(in srgb,var(--ink) 23%,transparent)),
        repeating-linear-gradient(90deg,transparent 0 1px,
          color-mix(in srgb,white 3%,transparent) 1px 2px,
          color-mix(in srgb,var(--ink) 6%,transparent) 2px 3px);
      background-size:190% 100%,auto}
    .door-leaf::before,.door-leaf::after{content:"";position:absolute;inset-block:0}
    .door-leaf::before{width:3cqmin;
      background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--ink) 17%,transparent) 57%,
        color-mix(in srgb,white 11%,transparent) 64%,var(--ink) 74%)}
    .door-leaf::after{width:clamp(2px,.66cqmin,9px);background:
      linear-gradient(175deg,transparent 17%,#fff5 35%,transparent 42%,#0004 86%),
      linear-gradient(90deg,color-mix(in srgb,var(--accent) 45%,var(--ink)),
        var(--accent) 34%,color-mix(in srgb,var(--accent) 77%,white) 53%,var(--accent) 60%,var(--ink))}
    .wide{left:0;width:61%;z-index:3}
    .narrow{right:0;width:calc(39% + 1px)}
    .wide::before,.wide::after{right:0}
    .narrow::before,.narrow::after{left:0;transform:scaleX(-1)}
    .narrow::after{width:clamp(1px,.27cqmin,5px)}
  `)
  const a=api.el('div',{class:'door-leaf wide','aria-hidden':'true'},root)
  const b=api.el('div',{class:'door-leaf narrow','aria-hidden':'true'},root)
  function close(t){
    t=Math.max(0,Math.min(1,t))
    return t*t*(3-2*t)
  }
  function seek(t){
    from.inert=t>=.5
    to.inert=t<.5
    from.style.visibility=t<.5?'visible':'hidden'
    to.style.visibility=t>=.5?'visible':'hidden'
    a.hidden=b.hidden=t<=0||t>=1
    if(a.hidden)return
    const left=close(t/.462)-close((t-.531)/.469)
    const right=close((t-.064)/.424)-close((t-.507)/.406)
    a.style.transform=`translateX(${-109*(1-left)}%)`
    b.style.transform=`translateX(${114*(1-right)}%)`
    a.style.backgroundPosition=`${72-61*left}% 0,0 0`
    b.style.backgroundPosition=`${14+54*right}% 0,0 0`
    a.style.opacity=String(Math.min(1,left*20))
    b.style.opacity=String(Math.min(1,right*20))
  }
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
