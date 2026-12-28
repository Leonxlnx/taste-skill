export const meta = {
  id:'index-lift',title:'Index lift',kind:'transition',
  tags:['folder','archive','tab','drawer'],
  use:'Pull a selected entry up over an archive, keeping the previous page visible above its tab.',
  interaction:'A narrow tab catches at the lower right, travels sideways on its shoulder and pulls the entire detail sheet into view.',
  ratio:1.52,defaults:{paper:'#ecefea',ink:'#252527',accent:'#f2d145',duration:1310}
}

export function mount(root,p,api) {
  const {from,to}=api
  api.css(`
    .divider{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;overflow:visible}
    .divider path:first-child{filter:drop-shadow(0 -0.5cqmin 0.9cqmin rgb(0 0 0 / 16%))}
    [data-taste-plane="to"]{z-index:1}
  `)
  const edge=api.svg('svg',{class:'divider','aria-hidden':'true',preserveAspectRatio:'none'},root)
  const tab=api.svg('path',{fill:'var(--accent)'},edge)
  const bevel=api.svg('path',{fill:'var(--ink)'},edge)
  const crease=api.svg('path',{fill:'var(--paper)'},edge)
  let w=1,h=1,last=0
  const glide=t=>(1-Math.cos(Math.PI*Math.min(1,Math.max(0,t))))*.5
  function seek(t) {
    last=t
    from.inert=t>=.52
    to.inert=t<.52
    const moving=t>0&&t<1
    edge.style.display=moving?'block':'none'
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    from.style.opacity=t===1?'0':'1'
    to.style.opacity=t===0?'0':'1'
    if(!moving) {
      for(const face of [from,to]) {
        face.style.transform='none'
        face.style.clipPath='none'
      }
      return
    }
    const a=glide(t/.31), b=glide((t-.22)/.78)
    const d=Math.min(w,h)
    // Keep the tab just inside the frame as the user draws it across the index.
    const travel=glide((t-.105)/.665)
    const width=Math.min(w*.79,w*.225+d*.14+travel*w*.12)
    const x=(w-width)*(.9-.76*travel)
    const shoulder=d*(.117+.011*Math.sin(Math.PI*travel))
    const roll=shoulder*.54
    const skirt=d*(.035+.014*Math.sin(Math.PI*b))
    const y=h+(1-a)*(shoulder+skirt+3)-b*(h+skirt+3)
    const top=y-shoulder, r=Math.min(roll,width*.19), end=x+width
    tab.setAttribute('d',`M-2 ${y} H${x-r}
      C${x} ${y} ${x} ${top} ${x+r} ${top}
      H${end-r} C${end} ${top} ${end} ${y} ${end+r} ${y}
      H${w+2} V${y+skirt+1} H-2Z`)
    // A diagonal nick in the divider stays in the same place relative to the tab.
    const g=x+width*.29, s=shoulder*.21
    bevel.setAttribute('d',`M${g} ${top} h${s*.68} l${-s*1.44} ${shoulder} h${-s*.68}Z`)
    crease.setAttribute('d',`M${g+s} ${top} h${s*.28} l${-s*1.44} ${shoulder} h${-s*.28}Z`)
    const boundary=y+skirt
    const retreat=Math.min(.09*h*b,Math.max(0,h-boundary))
    const incoming=Math.max(0,boundary)*(.64+.36*b)
    from.style.transform=`translateY(${-retreat}px)`
    from.style.clipPath=`inset(0 0 ${Math.max(0,h-boundary-retreat)}px)`
    to.style.transform=`translateY(${incoming}px)`
    to.style.clipPath=`inset(${Math.max(0,boundary-incoming)}px 0 0)`
  }
  api.resize((W,H)=>{
    w=Math.max(W,1);h=Math.max(H,1)
    edge.setAttribute('viewBox',`0 0 ${w} ${h}`)
    seek(last)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
