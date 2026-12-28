export const meta = {
  id:'capsule-address', title:'Capsule address', kind:'transition',
  tags:['facade','capsules','metabolism','diagonal'],
  use:'Move between rooms in a housing project or entries in a modular archive.',
  interaction:'Pull clear of a projecting room, rise diagonally above the portholes and dock in the next room.',
  ratio:1.28,
  defaults:{paper:'#e5e2d9',ink:'#282828',accent:'#df3932',distance:2.9,duration:2100}
}

export function mount(root,p,api) {
  const {svg,from,to}=api
  const distance=Math.max(2.3,Math.min(3.55,Number(p.distance)||2.9))
  const view=api.el('div',{},root)
  view.style.cssText='position:absolute;inset:0'
  const facade=svg('svg',{width:'100%',height:'100%','aria-hidden':true},view)
  facade.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:visible;background:var(--ink)'
  view.appendChild(from)
  view.appendChild(to)
  const tone=n=>`color-mix(in srgb,var(--ink) ${n}%,var(--paper))`
  const shells=svg('g',{},facade),windows=svg('g',{},facade)
  const units=[]
  for(let col=-1;col<=2;col++) for(let row=-2;row<=1;row++) {
    const live=col===0&&row===0||col===1&&row===-1
    const casing=svg('g',{},windows)
    const moulding=svg('rect',{fill:live?'var(--accent)':'var(--paper)'},casing)
    const cap=svg('rect',{fill:tone(18)},casing)
    const glass=live?null:svg('g',{},casing)
    if(glass) {
      svg('circle',{r:1,fill:tone(61)},glass)
      svg('circle',{r:.928,cy:.036,fill:'var(--ink)'},glass)
      svg('path',{d:'M-.89,.235A.92,.92 0 0 1 .85,-.35Z',fill:tone(83)},glass)
      svg('path',{d:'M-.44,-.8V.84M.185,-.865V.933',stroke:tone(29),'stroke-width':.025},glass)
    }
    const sides=[tone(28),tone(77),tone(54),tone(65)].map(fill=>svg('path',{fill},shells))
    units.push({x:col*1.24,y:row*1.24,casing,moulding,cap,glass,sides})
  }
  let w=1,h=1,time=0
  const ease=x=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,x)))
  function seek(t) {
    time=t
    from.inert=t>.5
    to.inert=!from.inert
    from.style.opacity=t===1?'0':'1'
    to.style.opacity=t===0?'0':'1'
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    facade.style.display=t===0||t===1?'none':'block'
    if (t===0||t===1) {
      view.style.transform=from.style.transform=to.style.transform='none'
      return
    }
    const rise=ease((t-.085)/.78),slide=ease((t-.145)/.78)
    const pull=Math.sin(Math.PI*t)**2
    const z=1+(distance-1)*pull
    const ex=slide*1.24,ey=-rise*1.24
    view.style.transform=`rotate(${3.5*pull*Math.sin(2*Math.PI*t)}deg)`
    for (const [layer,x,y] of [[from,0,0],[to,1.24,-1.24]]) {
      layer.style.transform=`translate(${100*(x-ex)/z}%,${100*(y-ey)/z}%) scale(${1/z})`
    }
    for (const {x,y,casing,sides} of units) {
      const px=x-ex,py=y-ey
      casing.setAttribute('transform',`translate(${w*(.5+px/z)} ${h*(.5+py/z)}) scale(${1/z})`)
      // Project each extrusion toward the same vanishing point as the shell.
      const corners=d=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
        `${w*(.5+(px+.558*i)/d)},${h*(.5+(py+.558*j)/d)}`)
      const front=corners(z),rear=corners(z+.42)
      for (let i=0;i<4;i++) {
        const j=(i+1)%4
        sides[i].setAttribute('d',`M${front[i]}L${front[j]}L${rear[j]}L${rear[i]}Z`)
      }
    }
  }
  api.resize((width,height)=>{
    w=Math.max(1,width);h=Math.max(1,height)
    function rect(item,x,y,a,b) {
      for (const [attr,value] of Object.entries({x:x*w,y:y*h,width:a*w,height:b*h})) item.setAttribute(attr,value)
    }
    for (const {moulding,glass,cap} of units) {
      rect(moulding,-.56,-.56,1.12,1.12)
      rect(cap,-.56,-.56,1.12,.025)
      if(glass) glass.setAttribute('transform',`scale(${.368*Math.min(w,h)})`)
    }
    seek(time)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
