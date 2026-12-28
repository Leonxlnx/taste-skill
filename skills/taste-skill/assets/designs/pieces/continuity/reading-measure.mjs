export const meta = {
  id:'reading-measure',title:'Reading measure',kind:'transition',
  tags:['braces','typography','detail','reading'],
  use:'Open an endnote, inset or illustration directly from the middle of a reading column.',
  interaction:'Two typefoundry braces stretch around a line of the new page. Their terminals part to release the full spread.',
  ratio:1.55,defaults:{paper:'#fffef6',ink:'#2b1732',accent:'#d8eb4c',duration:1470}
}

export function mount(root,p,api) {
  const {from,to}=api
  const ornaments=api.svg('svg',{'aria-hidden':'true',preserveAspectRatio:'none'},root)
  ornaments.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2'
  const rules=api.svg('path',{fill:'none',stroke:'var(--accent)'},ornaments)
  const pair=api.svg('path',{fill:'var(--ink)',stroke:'var(--paper)','stroke-linejoin':'round'},ornaments)
  let W=1,H=1,progress=0
  const ease=t=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,t)))
  function seek(t) {
    progress=t
    from.inert=t>.54
    to.inert=t<=.54
    const open=t>0&&t<1
    ornaments.style.display=open?'block':'none'
    for(const node of [from,to]) {
      node.style.visibility=!open&&node.inert?'hidden':'visible'
      node.style.opacity=!open&&node.inert?'0':'1'
      if(!open) node.style.clipPath=node.style.transform='none'
    }
    if(!open) return

    const q=ease(t)
    const w=W*(.16*ease(t/.36)+.18*ease((t-.18)/.5)+.185*ease((t-.59)/.41))
    const h=H*(.092*ease(t/.245)+.462*ease((t-.145)/.774))
    const d=Math.min(W,H)
    const stem=Math.min(d*.084,w*.63,h*.41)*ease((1-t)/.255)
    const middleX=W/2,middleY=H/2
    function point(side,vertical,k) {
      return (x,y)=>`${middleX+side*(w+stem*x)/k} ${middleY+vertical*y*h/k} `
    }
    // Trace the inner pen contour once, then use it to crop both live pages.
    function inner(at) {
      return 'C'+at(-.18,-.96)+at(-.08,-.79)+at(-.08,-.56)
        +'C'+at(-.08,-.28)+at(-.04,-.083)+at(.68,0)
        +'C'+at(-.04,.083)+at(-.08,.28)+at(-.08,.56)
        +'C'+at(-.08,.79)+at(-.18,.96)+at(-.93,1)
    }
    function brace(side) {
      const pt=point(side,1,1)
      return 'M'+pt(-.93,-1)+inner(pt)
        +'C'+pt(.45,.986)+pt(.38,.707)+pt(.38,.55)
        +'C'+pt(.38,.255)+pt(.345,.11)+pt(.96,.025)
        +'L'+pt(.96,-.025)
        +'C'+pt(.345,-.11)+pt(.38,-.255)+pt(.38,-.55)
        +'C'+pt(.38,-.707)+pt(.45,-.986)+pt(-.93,-1)+'Z'
    }
    function windowPath(k) {
      const east=point(1,1,k),west=point(-1,-1,k)
      return 'M'+east(-.93,-1)+inner(east)+'L'+west(-.93,-1)+inner(west)+'Z'
    }
    const a=1+.101*q,b=1+.166*(1-q)
    from.style.transform=`scale(${a})`
    to.style.transform=`scale(${b})`
    from.style.clipPath=`path(evenodd, "M-2 -2H${W+2}V${H+2}H-2Z${windowPath(a)}")`
    to.style.clipPath=`path("${windowPath(b)}")`
    pair.setAttribute('d',brace(-1)+brace(1))
    pair.setAttribute('stroke-width',Math.min(stem*.076,d*.0036))
    const x=middleX-w+.93*stem,right=middleX+w-.93*stem
    rules.setAttribute('d',`M${x} ${middleY-h}H${right}M${x} ${middleY+h}H${right}`)
    rules.setAttribute('stroke-width',Math.min(stem*.17,d*.007))
  }
  api.resize((w,h)=>{
    W=Math.max(w,1);H=Math.max(h,1)
    ornaments.setAttribute('viewBox',`0 0 ${W} ${H}`)
    seek(progress)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
